/** Asistencias (ingreso con QR o manual), contactos de recuperación e inactivos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';
import { detalleIngreso, generarClave, leerCodigo, validarIngreso, type ResultadoIngreso } from '../lib/ingreso';
import { diasParaVencer } from '../lib/membresias';
import { calcularInactivos, DIAS_INACTIVIDAD_DEFECTO, type Inactivo, type SocioActividad } from '../lib/recuperacion';
import { guardarAjuste, leerAjuste } from './ajustes';
import { obtenerSocio, socioPorCodigo, type SocioResumen } from './socios';

/** Clave secreta del gimnasio para firmar los carnets (se crea la primera vez). */
export async function claveGimnasio(db: SQLiteDatabase): Promise<string> {
  const guardada = await leerAjuste(db, 'clave_qr');
  if (guardada) return guardada;
  const nueva = generarClave();
  await guardarAjuste(db, 'clave_qr', nueva);
  return nueva;
}

export type Lectura = { resultado: ResultadoIngreso; socio: SocioResumen | null; codigo: string; detalle: string; ms: number };

/** Procesa una lectura del escáner o del ingreso manual y, si es válida, registra la asistencia (HU-02). */
export async function procesarLectura(db: SQLiteDatabase, texto: string, registradoPor: string, origen: 'qr' | 'manual', ahora = new Date()): Promise<Lectura> {
  const inicio = Date.now();
  const hoy = hoyISO(ahora);
  const leido = leerCodigo(texto);
  const codigo = leido.tipo === 'vacio' ? '' : leido.codigo;
  const [clave, socio] = await Promise.all([claveGimnasio(db), codigo ? socioPorCodigo(db, codigo, hoy) : Promise.resolve(null)]);
  const ultima = socio ? ((await db.getFirstAsync<{ f: string | null }>('SELECT MAX(fecha) AS f FROM asistencias WHERE socio_id = ?', socio.id))?.f ?? null) : null;
  const membresia = socio?.m_id && socio.desde && socio.hasta ? { desde: socio.desde, hasta: socio.hasta, estado: socio.m_estado ?? 'activa', clases_total: socio.clases_total, clases_usadas: socio.clases_usadas } : null;
  const resultado = validarIngreso({ leido, clave, socio, membresia, ultimaAsistencia: ultima, ahora, hoy });
  let actualizado = socio;
  if (resultado.estado === 'valido' && socio) {
    await db.runAsync('INSERT INTO asistencias (socio_id, membresia_id, fecha, origen, registrado_por) VALUES (?, ?, ?, ?, ?)', socio.id, socio.m_id, ahora.toISOString(), origen, registradoPor);
    actualizado = await obtenerSocio(db, socio.id, hoy);
  }
  const restantes = actualizado?.clases_total != null ? Math.max(0, actualizado.clases_total - actualizado.clases_usadas) : null;
  const detalle = detalleIngreso(resultado, { diasParaVencer: socio?.hasta ? diasParaVencer(socio.hasta, hoy) : undefined, clasesRestantes: restantes });
  return { resultado, socio: actualizado, codigo, detalle, ms: Date.now() - inicio };
}

export type Asistencia = { id: number; socio_id: number; socio: string; foto: string | null; codigo_qr: string; fecha: string; origen: string; registrado_por: string | null };

export function listarAsistencias(db: SQLiteDatabase, f: { socioId?: number; desde?: string; limite?: number } = {}): Promise<Asistencia[]> {
  const donde: string[] = [];
  const args: (string | number)[] = [];
  if (f.socioId) {
    donde.push('a.socio_id = ?');
    args.push(f.socioId);
  }
  if (f.desde) {
    donde.push('a.fecha >= ?');
    args.push(f.desde);
  }
  return db.getAllAsync<Asistencia>(
    `SELECT a.id, a.socio_id, s.nombre AS socio, s.foto, s.codigo_qr, a.fecha, a.origen, a.registrado_por FROM asistencias a JOIN socios s ON s.id = a.socio_id
     ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''} ORDER BY a.fecha DESC LIMIT ?`,
    ...args, f.limite ?? 400,
  );
}

export const borrarAsistencia = (db: SQLiteDatabase, id: number) => db.runAsync('DELETE FROM asistencias WHERE id = ?', id);

export async function asistenciasDeHoy(db: SQLiteDatabase, hoy = hoyISO()): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM asistencias WHERE substr(fecha, 1, 10) = ?', hoy))?.n ?? 0;
}

export async function diasInactividad(db: SQLiteDatabase): Promise<number> {
  const v = Number(await leerAjuste(db, 'dias_inactividad'));
  return Number.isInteger(v) && v > 0 ? v : DIAS_INACTIVIDAD_DEFECTO;
}

/** Socios con membresía vigente que pasaron el plazo sin venir (HU-03). */
export async function listarInactivos(db: SQLiteDatabase, hoy = hoyISO()): Promise<{ plazo: number; inactivos: (Inactivo & { telefono: string | null; foto: string | null; plan: string | null })[] }> {
  const plazo = await diasInactividad(db);
  const filas = await db.getAllAsync<{ id: number; nombre: string; telefono: string | null; foto: string | null; plan: string | null; desde: string | null; hasta: string | null; estado: string | null; clases_total: number | null; clases_usadas: number; ultima: string | null; contacto: string | null }>(
    `SELECT s.id, s.nombre, s.telefono, s.foto, p.nombre AS plan, m.desde, m.hasta, m.estado, m.clases_total,
      (SELECT COUNT(*) FROM asistencias a WHERE a.membresia_id = m.id) AS clases_usadas,
      (SELECT MAX(a.fecha) FROM asistencias a WHERE a.socio_id = s.id) AS ultima,
      (SELECT MAX(c.fecha) FROM contactos c WHERE c.socio_id = s.id) AS contacto
     FROM socios s LEFT JOIN membresias m ON m.id = (SELECT x.id FROM membresias x WHERE x.socio_id = s.id AND x.estado != 'anulada' ORDER BY (x.desde <= ?) DESC, x.hasta DESC LIMIT 1)
     LEFT JOIN planes p ON p.id = m.plan_id`,
    hoy,
  );
  const socios: SocioActividad[] = filas.map((f) => ({
    id: f.id,
    nombre: f.nombre,
    ultimaAsistencia: f.ultima,
    ultimoContacto: f.contacto,
    membresia: f.desde && f.hasta ? { desde: f.desde, hasta: f.hasta, estado: f.estado ?? 'activa', clases_total: f.clases_total, clases_usadas: f.clases_usadas } : null,
  }));
  const extra = new Map(filas.map((f) => [f.id, f]));
  return { plazo, inactivos: calcularInactivos(socios, hoy, plazo).map((i) => ({ ...i, telefono: extra.get(i.id)?.telefono ?? null, foto: extra.get(i.id)?.foto ?? null, plan: extra.get(i.id)?.plan ?? null })) };
}

export type Contacto = { id: number; socio_id: number; socio: string; foto: string | null; resultado: string; fecha: string; canal: string; mensaje: string | null; volvio_en: string | null };

export function listarContactos(db: SQLiteDatabase, socioId?: number): Promise<Contacto[]> {
  return db.getAllAsync<Contacto>(
    `SELECT c.id, c.socio_id, s.nombre AS socio, s.foto, c.resultado, c.fecha, c.canal, c.mensaje,
      (SELECT MIN(a.fecha) FROM asistencias a WHERE a.socio_id = c.socio_id AND a.fecha > c.fecha) AS volvio_en FROM contactos c JOIN socios s ON s.id = c.socio_id ${socioId ? 'WHERE c.socio_id = ?' : ''} ORDER BY c.fecha DESC, c.id DESC LIMIT 300`,
    ...(socioId ? [socioId] : []),
  );
}

export async function registrarContacto(db: SQLiteDatabase, d: { socioId: number; resultado: string; canal: string; mensaje: string | null }, ahora = new Date().toISOString()): Promise<number> {
  const r = await db.runAsync('INSERT INTO contactos (socio_id, resultado, fecha, canal, mensaje) VALUES (?, ?, ?, ?, ?)', d.socioId, d.resultado, ahora, d.canal, d.mensaje);
  return r.lastInsertRowId;
}

export const cambiarResultadoContacto = (db: SQLiteDatabase, id: number, resultado: string) => db.runAsync('UPDATE contactos SET resultado = ? WHERE id = ?', resultado, id);
export const borrarContacto = (db: SQLiteDatabase, id: number) => db.runAsync('DELETE FROM contactos WHERE id = ?', id);
