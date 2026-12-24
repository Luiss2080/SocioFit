/** Cifras del Inicio, del indicador de renovación (HU-05) y de los informes. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias, sumarMeses } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { resumenEstados, type Resumen } from '../lib/informes';
import { indicadorRenovacion, type Indicador } from '../lib/recuperacion';
import { todasLasMembresias } from './membresias';
import { listarSocios } from './socios';

export async function resumenGimnasio(db: SQLiteDatabase, hoy = hoyISO()): Promise<Resumen & { hoy: number; cobradoMes: number }> {
  const socios = await listarSocios(db, hoy);
  const r = resumenEstados(socios.map((s) => s.estado));
  const hoyN = (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM asistencias WHERE substr(fecha, 1, 10) = ?', hoy))?.n ?? 0;
  const cobrado = (await db.getFirstAsync<{ t: number | null }>('SELECT SUM(monto) AS t FROM pagos WHERE anulado = 0 AND substr(fecha, 1, 7) = ?', hoy.slice(0, 7)))?.t ?? 0;
  return { ...r, hoy: hoyN, cobradoMes: cobrado };
}

/** Indicador de los últimos `meses` meses, del más viejo al actual. */
export async function indicadorPorMes(db: SQLiteDatabase, meses = 6, hoy = hoyISO()): Promise<({ mes: string } & Indicador)[]> {
  const todas = await todasLasMembresias(db);
  const lista: ({ mes: string } & Indicador)[] = [];
  for (let i = meses - 1; i >= 0; i--) {
    const mes = sumarMeses(hoy, -i).slice(0, 7);
    lista.push({ mes, ...indicadorRenovacion(todas, mes, hoy) });
  }
  return lista;
}

/** Socios cuya membresía venció en el mes y todavía no renovaron (para contactarlos). */
export async function sinRenovarDelMes(db: SQLiteDatabase, mes: string, hoy = hoyISO()) {
  return db.getAllAsync<{ id: number; nombre: string; telefono: string | null; foto: string | null; hasta: string; plan: string }>(
    `SELECT s.id, s.nombre, s.telefono, s.foto, m.hasta, p.nombre AS plan FROM membresias m JOIN socios s ON s.id = m.socio_id JOIN planes p ON p.id = m.plan_id
     WHERE m.estado != 'anulada' AND substr(m.hasta, 1, 7) = ? AND m.hasta < ?
       AND NOT EXISTS (SELECT 1 FROM membresias o WHERE o.socio_id = m.socio_id AND o.id != m.id AND o.estado != 'anulada' AND o.desde > m.desde)
     ORDER BY m.hasta DESC`,
    mes, hoy,
  );
}

export type Estadisticas = {
  porHora: { hora: number; n: number }[];
  porDia: { dia: number; n: number }[];
  ingresosMes: { mes: string; total: number }[];
  porPlan: { plan: string; tipo: string; n: number }[];
  porMetodo: { metodo: string; total: number }[];
  asistencias: number;
  promedioDiario: number;
  sociosQueVinieron: number;
};

/** Estadísticas del período (últimos `dias` días). */
export async function estadisticas(db: SQLiteDatabase, dias: number, hoy = hoyISO()): Promise<Estadisticas> {
  const desde = sumarDias(hoy, -(dias - 1));
  const [porHora, porDia, ingresosMes, porPlan, porMetodo, total] = await Promise.all([
    db.getAllAsync<{ hora: number; n: number }>("SELECT CAST(strftime('%H', fecha, 'localtime') AS INTEGER) AS hora, COUNT(*) AS n FROM asistencias WHERE fecha >= ? GROUP BY hora ORDER BY hora", desde),
    db.getAllAsync<{ dia: number; n: number }>("SELECT CAST(strftime('%w', fecha, 'localtime') AS INTEGER) AS dia, COUNT(*) AS n FROM asistencias WHERE fecha >= ? GROUP BY dia", desde),
    db.getAllAsync<{ mes: string; total: number }>("SELECT substr(fecha, 1, 7) AS mes, SUM(monto) AS total FROM pagos WHERE anulado = 0 AND fecha >= ? GROUP BY mes ORDER BY mes", sumarMeses(hoy, -5)),
    db.getAllAsync<{ plan: string; tipo: string; n: number }>(
      "SELECT p.nombre AS plan, p.tipo, COUNT(DISTINCT m.socio_id) AS n FROM membresias m JOIN planes p ON p.id = m.plan_id WHERE m.estado != 'anulada' AND m.desde <= ? AND m.hasta >= ? GROUP BY p.id ORDER BY n DESC",
      hoy, hoy,
    ),
    db.getAllAsync<{ metodo: string; total: number }>('SELECT metodo, SUM(monto) AS total FROM pagos WHERE anulado = 0 AND fecha >= ? GROUP BY metodo ORDER BY total DESC', desde),
    db.getFirstAsync<{ n: number; socios: number }>('SELECT COUNT(*) AS n, COUNT(DISTINCT socio_id) AS socios FROM asistencias WHERE fecha >= ?', desde),
  ]);
  const asistencias = total?.n ?? 0;
  return { porHora, porDia, ingresosMes, porPlan, porMetodo, asistencias, promedioDiario: Math.round((asistencias / dias) * 10) / 10, sociosQueVinieron: total?.socios ?? 0 };
}
