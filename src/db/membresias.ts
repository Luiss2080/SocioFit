/** Planes, membresías (asignar, renovar, congelar, anular) y pagos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';
import { calcularRenovacion, validarCongelar, vencimientoAlDescongelar, type TipoPlan } from '../lib/membresias';

export type Plan = { id: number; nombre: string; tipo: TipoPlan; precio: number; dias: number; clases: number | null; descripcion: string | null; activo: number; socios: number };

export function listarPlanes(db: SQLiteDatabase, soloActivos = false, hoy = hoyISO()): Promise<Plan[]> {
  return db.getAllAsync<Plan>(
    `SELECT p.id, p.nombre, p.tipo, p.precio, p.dias, p.clases, p.descripcion, p.activo,
      (SELECT COUNT(DISTINCT m.socio_id) FROM membresias m WHERE m.plan_id = p.id AND m.estado != 'anulada' AND m.hasta >= ?) AS socios
     FROM planes p ${soloActivos ? 'WHERE p.activo = 1' : ''} ORDER BY p.activo DESC, p.dias, p.precio`,
    hoy,
  );
}

export const obtenerPlan = (db: SQLiteDatabase, id: number) => db.getFirstAsync<Plan>('SELECT id, nombre, tipo, precio, dias, clases, descripcion, activo, 0 AS socios FROM planes WHERE id = ?', id);

export type DatosPlan = { nombre: string; tipo: TipoPlan; precio: number; dias: number; clases: number | null; descripcion: string | null };

export async function guardarPlan(db: SQLiteDatabase, d: DatosPlan, id?: number): Promise<number> {
  const clases = d.tipo === 'clases' ? d.clases : null;
  if (id) {
    await db.runAsync('UPDATE planes SET nombre = ?, tipo = ?, precio = ?, dias = ?, clases = ?, descripcion = ? WHERE id = ?', d.nombre.trim(), d.tipo, d.precio, d.dias, clases, d.descripcion?.trim() || null, id);
    return id;
  }
  const r = await db.runAsync('INSERT INTO planes (nombre, tipo, precio, dias, clases, descripcion) VALUES (?, ?, ?, ?, ?, ?)', d.nombre.trim(), d.tipo, d.precio, d.dias, clases, d.descripcion?.trim() || null);
  return r.lastInsertRowId;
}

/** Un plan con membresías no se borra (se perdería el historial): se desactiva. */
export async function borrarOArchivarPlan(db: SQLiteDatabase, id: number): Promise<'borrado' | 'archivado'> {
  const usado = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM membresias WHERE plan_id = ?', id);
  if (usado?.n) {
    await db.runAsync('UPDATE planes SET activo = 0 WHERE id = ?', id);
    return 'archivado';
  }
  await db.runAsync('DELETE FROM planes WHERE id = ?', id);
  return 'borrado';
}

export const reactivarPlan = (db: SQLiteDatabase, id: number) => db.runAsync('UPDATE planes SET activo = 1 WHERE id = ?', id);

export type Membresia = { id: number; socio_id: number; plan_id: number; plan: string; tipo: TipoPlan; desde: string; hasta: string; estado: string; precio: number; clases_total: number | null; clases_usadas: number; renovada_de: number | null; congelada_desde: string | null };

export function membresiasDeSocio(db: SQLiteDatabase, socioId: number): Promise<Membresia[]> {
  return db.getAllAsync<Membresia>(
    `SELECT m.id, m.socio_id, m.plan_id, p.nombre AS plan, p.tipo, m.desde, m.hasta, m.estado, m.precio, m.clases_total, m.renovada_de,
      (SELECT COUNT(*) FROM asistencias a WHERE a.membresia_id = m.id) AS clases_usadas,
      (SELECT c.desde FROM congelamientos c WHERE c.membresia_id = m.id AND c.hasta IS NULL) AS congelada_desde
     FROM membresias m JOIN planes p ON p.id = m.plan_id WHERE m.socio_id = ? ORDER BY m.desde DESC, m.id DESC`,
    socioId,
  );
}

export type MetodoPago = 'efectivo' | 'qr' | 'transferencia' | 'tarjeta';
export const METODOS_PAGO: { valor: MetodoPago; texto: string; icono: 'cash' | 'qr-code' | 'swap-horizontal' | 'card' }[] = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash' },
  { valor: 'qr', texto: 'QR', icono: 'qr-code' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal' },
  { valor: 'tarjeta', texto: 'Tarjeta', icono: 'card' },
];
export const nombreMetodo = (m: string) => METODOS_PAGO.find((x) => x.valor === m)?.texto ?? m;

/**
 * Asigna o renueva un plan y registra el pago en una sola transacción. RP-01: si la membresía actual sigue
 * vigente, la nueva empieza al día siguiente de su vencimiento.
 */
export async function renovar(
  db: SQLiteDatabase,
  d: { socioId: number; planId: number; monto: number; metodo: MetodoPago; registradoPor: string },
  hoy = hoyISO(),
  ahora = new Date().toISOString(),
): Promise<{ id: number; desde: string; hasta: string; extendida: boolean }> {
  const plan = await obtenerPlan(db, d.planId);
  if (!plan) throw new Error('El plan no existe');
  if (!Number.isFinite(d.monto) || d.monto < 0) throw new Error('El monto debe ser mayor o igual a 0');
  const actual = await db.getFirstAsync<{ id: number; hasta: string }>("SELECT id, hasta FROM membresias WHERE socio_id = ? AND estado != 'anulada' ORDER BY hasta DESC LIMIT 1", d.socioId);
  const r = calcularRenovacion(actual?.hasta ?? null, hoy, plan.dias);
  let id = 0;
  await db.withTransactionAsync(async () => {
    const x = await db.runAsync(
      'INSERT INTO membresias (socio_id, plan_id, inicio, fin, desde, hasta, estado, precio, clases_total, renovada_de, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      d.socioId, plan.id, r.desde, r.hasta, r.desde, r.hasta, 'activa', d.monto, plan.tipo === 'clases' ? plan.clases : null, actual?.id ?? null, ahora,
    );
    id = x.lastInsertRowId;
    await db.runAsync('INSERT INTO pagos (socio_id, membresia_id, monto, metodo, concepto, fecha, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?)', d.socioId, id, d.monto, d.metodo, `${actual ? 'Renovación' : 'Alta'}: ${plan.nombre}`, ahora, d.registradoPor);
  });
  return { id, ...r };
}

/** Congela la membresía: deja de alertar (RP-03) y no permite entrar hasta descongelarla. */
export async function congelar(db: SQLiteDatabase, m: Membresia, dias: number, motivo: string | null, hoy = hoyISO()): Promise<string | null> {
  const error = validarCongelar(m, hoy, dias);
  if (error) return error;
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE membresias SET estado = 'congelada' WHERE id = ?", m.id);
    await db.runAsync('INSERT INTO congelamientos (membresia_id, desde, motivo) VALUES (?, ?, ?)', m.id, hoy, motivo?.trim() || `Congelada por ${dias} días`);
  });
  return null;
}

/** Descongela y corre el vencimiento los días que estuvo congelada. */
export async function descongelar(db: SQLiteDatabase, m: Membresia, hoy = hoyISO()): Promise<{ hasta: string; dias: number }> {
  const r = vencimientoAlDescongelar(m.hasta, m.congelada_desde ?? hoy, hoy);
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE membresias SET estado = 'activa', hasta = ?, fin = ? WHERE id = ?", r.hasta, r.hasta, m.id);
    await db.runAsync('UPDATE congelamientos SET hasta = ? WHERE membresia_id = ? AND hasta IS NULL', hoy, m.id);
  });
  return r;
}

/** Anula una membresía cargada por error y su pago. */
export async function anularMembresia(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE membresias SET estado = 'anulada' WHERE id = ?", id);
    await db.runAsync('UPDATE pagos SET anulado = 1 WHERE membresia_id = ?', id);
  });
}

export type Pago = { id: number; socio_id: number; socio: string; monto: number; metodo: MetodoPago; concepto: string; fecha: string; anulado: number; registrado_por: string | null };

export function listarPagos(db: SQLiteDatabase, f: { socioId?: number; desde?: string; limite?: number } = {}): Promise<Pago[]> {
  const donde: string[] = [];
  const args: (string | number)[] = [];
  if (f.socioId) {
    donde.push('p.socio_id = ?');
    args.push(f.socioId);
  }
  if (f.desde) {
    donde.push('p.fecha >= ?');
    args.push(f.desde);
  }
  return db.getAllAsync<Pago>(
    `SELECT p.id, p.socio_id, s.nombre AS socio, p.monto, p.metodo, p.concepto, p.fecha, p.anulado, p.registrado_por FROM pagos p JOIN socios s ON s.id = p.socio_id
     ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''} ORDER BY p.fecha DESC, p.id DESC LIMIT ?`,
    ...args, f.limite ?? 500,
  );
}

export const anularPago = (db: SQLiteDatabase, id: number) => db.runAsync('UPDATE pagos SET anulado = 1 WHERE id = ?', id);
export const restaurarPago = (db: SQLiteDatabase, id: number) => db.runAsync('UPDATE pagos SET anulado = 0 WHERE id = ?', id);

/** Todas las membresías (para el indicador de renovación). */
export const todasLasMembresias = (db: SQLiteDatabase) => db.getAllAsync<{ id: number; socio_id: number; desde: string; hasta: string; estado: string }>('SELECT id, socio_id, desde, hasta, estado FROM membresias');
