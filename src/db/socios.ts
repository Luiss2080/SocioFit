/** Socios del gimnasio: alta, edición, borrado, búsqueda y su membresía actual. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';
import { siguienteCodigo } from '../lib/ingreso';
import { estadoMembresia, type EstadoMembresia } from '../lib/membresias';

export type Socio = {
  id: number;
  nombre: string;
  telefono: string | null;
  codigo_qr: string;
  foto: string | null;
  documento: string | null;
  correo: string | null;
  nacimiento: string | null;
  objetivo: string | null;
  nota: string | null;
  favorito: number;
  creado_en: string | null;
};

export type SocioResumen = Socio & {
  m_id: number | null;
  plan: string | null;
  plan_tipo: string | null;
  desde: string | null;
  hasta: string | null;
  m_estado: string | null;
  clases_total: number | null;
  clases_usadas: number;
  ultima: string | null;
  estado: EstadoMembresia | 'sin_plan';
};

const COLUMNAS = 's.id, s.nombre, s.telefono, s.codigo_qr, s.foto, s.documento, s.correo, s.nacimiento, s.objetivo, s.nota, s.favorito, s.creado_en';

/** Membresía «actual» del socio: la que cubre hoy o, si no, la más reciente (no anulada). */
export const SQL_MEMBRESIA_ACTUAL = `(SELECT x.id FROM membresias x WHERE x.socio_id = s.id AND x.estado != 'anulada' ORDER BY (x.desde <= ?) DESC, x.hasta DESC LIMIT 1)`;

const SELECT_RESUMEN = `SELECT ${COLUMNAS}, m.id AS m_id, p.nombre AS plan, p.tipo AS plan_tipo, m.desde, m.hasta, m.estado AS m_estado, m.clases_total,
  (SELECT COUNT(*) FROM asistencias a WHERE a.membresia_id = m.id) AS clases_usadas,
  (SELECT MAX(a.fecha) FROM asistencias a WHERE a.socio_id = s.id) AS ultima
  FROM socios s LEFT JOIN membresias m ON m.id = ${SQL_MEMBRESIA_ACTUAL} LEFT JOIN planes p ON p.id = m.plan_id`;

type Fila = Omit<SocioResumen, 'estado'>;

export function conEstado(f: Fila, hoy = hoyISO()): SocioResumen {
  const estado = f.m_id && f.desde && f.hasta ? estadoMembresia({ desde: f.desde, hasta: f.hasta, estado: f.m_estado ?? 'activa', clases_total: f.clases_total, clases_usadas: f.clases_usadas }, hoy) : 'sin_plan';
  return { ...f, estado };
}

export async function listarSocios(db: SQLiteDatabase, hoy = hoyISO()): Promise<SocioResumen[]> {
  const filas = await db.getAllAsync<Fila>(`${SELECT_RESUMEN} ORDER BY s.nombre COLLATE NOCASE`, hoy);
  return filas.map((f) => conEstado(f, hoy));
}

export async function obtenerSocio(db: SQLiteDatabase, id: number, hoy = hoyISO()): Promise<SocioResumen | null> {
  const f = await db.getFirstAsync<Fila>(`${SELECT_RESUMEN} WHERE s.id = ?`, hoy, id);
  return f ? conEstado(f, hoy) : null;
}

export async function socioPorCodigo(db: SQLiteDatabase, codigo: string, hoy = hoyISO()): Promise<SocioResumen | null> {
  const f = await db.getFirstAsync<Fila>(`${SELECT_RESUMEN} WHERE s.codigo_qr = ? COLLATE NOCASE`, hoy, codigo.trim().toUpperCase());
  return f ? conEstado(f, hoy) : null;
}

export async function proximoCodigo(db: SQLiteDatabase): Promise<string> {
  const filas = await db.getAllAsync<{ codigo_qr: string }>('SELECT codigo_qr FROM socios');
  return siguienteCodigo(filas.map((f) => f.codigo_qr));
}

export type DatosSocio = { nombre: string; telefono: string | null; documento: string | null; correo: string | null; nacimiento: string | null; objetivo: string | null; nota: string | null; foto: string | null };

const limpio = (t: string | null) => (t && t.trim() ? t.trim() : null);

export async function existeNombre(db: SQLiteDatabase, nombre: string, salvo?: number): Promise<boolean> {
  const f = await db.getFirstAsync<{ id: number }>('SELECT id FROM socios WHERE nombre = ? COLLATE NOCASE AND id != ?', nombre.trim(), salvo ?? 0);
  return !!f;
}

export async function crearSocio(db: SQLiteDatabase, d: DatosSocio, ahora = new Date().toISOString()): Promise<number> {
  const codigo = await proximoCodigo(db);
  const r = await db.runAsync(
    'INSERT INTO socios (nombre, telefono, documento, correo, nacimiento, objetivo, nota, foto, codigo_qr, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    d.nombre.trim(), limpio(d.telefono), limpio(d.documento), limpio(d.correo), d.nacimiento, limpio(d.objetivo), limpio(d.nota), d.foto, codigo, ahora,
  );
  return r.lastInsertRowId;
}

export async function actualizarSocio(db: SQLiteDatabase, id: number, d: DatosSocio): Promise<void> {
  await db.runAsync(
    'UPDATE socios SET nombre = ?, telefono = ?, documento = ?, correo = ?, nacimiento = ?, objetivo = ?, nota = ?, foto = ? WHERE id = ?',
    d.nombre.trim(), limpio(d.telefono), limpio(d.documento), limpio(d.correo), d.nacimiento, limpio(d.objetivo), limpio(d.nota), d.foto, id,
  );
}

/** Borra el socio con sus membresías, asistencias, pagos y contactos (ON DELETE CASCADE), y su foto. */
export async function borrarSocio(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM socios WHERE id = ?', id);
}

export async function alternarFavorito(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE socios SET favorito = 1 - favorito WHERE id = ?', id);
}

/** Validación del formulario del socio. */
export function validarSocio(d: { nombre: string; telefono: string; correo: string }): Partial<Record<'nombre' | 'telefono' | 'correo', string>> {
  const e: Partial<Record<'nombre' | 'telefono' | 'correo', string>> = {};
  const n = d.nombre.trim();
  if (!n) e.nombre = 'Completa este campo';
  else if (n.length < 3) e.nombre = 'Usa al menos 3 caracteres';
  else if (n.length > 60) e.nombre = 'Usa como máximo 60 caracteres';
  const t = d.telefono.replace(/[\s-]/g, '');
  if (t && !/^\+?\d{7,15}$/.test(t)) e.telefono = 'Escribe solo números (de 7 a 15), por ejemplo 71234567';
  if (d.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) e.correo = 'Escribe un correo válido';
  return e;
}
