/** Cálculos de los informes y el CSV/PDF. Lógica pura con pruebas. */
import type { EstadoMembresia } from './membresias';

export type Resumen = { total: number; activos: number; porVencer: number; vencidos: number; congelados: number; sinPlan: number };

export function resumenEstados(estados: (EstadoMembresia | 'sin_plan')[]): Resumen {
  const r: Resumen = { total: estados.length, activos: 0, porVencer: 0, vencidos: 0, congelados: 0, sinPlan: 0 };
  for (const e of estados) {
    if (e === 'activa' || e === 'futura') r.activos++;
    else if (e === 'por_vencer') r.porVencer++;
    else if (e === 'vencida' || e === 'sin_clases') r.vencidos++;
    else if (e === 'congelada') r.congelados++;
    else r.sinPlan++;
  }
  return r;
}

/** Las 24 horas (o solo las de apertura) con su conteo, rellenando con 0. */
export function completarHoras(datos: { hora: number; n: number }[], desde = 6, hasta = 22): { hora: number; n: number }[] {
  const mapa = new Map(datos.map((d) => [d.hora, d.n]));
  const lista: { hora: number; n: number }[] = [];
  for (let h = desde; h <= hasta; h++) lista.push({ hora: h, n: mapa.get(h) ?? 0 });
  return lista;
}

/** Lunes a domingo con su conteo (strftime %w: 0 = domingo). */
export function completarDias(datos: { dia: number; n: number }[]): { dia: string; n: number }[] {
  const mapa = new Map(datos.map((d) => [d.dia, d.n]));
  return [1, 2, 3, 4, 5, 6, 0].map((d) => ({ dia: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][d], n: mapa.get(d) ?? 0 }));
}

export function horaPico(datos: { hora: number; n: number }[]): number | null {
  let mejor: { hora: number; n: number } | null = null;
  for (const d of datos) if (d.n > 0 && (!mejor || d.n > mejor.n)) mejor = d;
  return mejor?.hora ?? null;
}

export const bs = (monto: number) => `Bs ${monto.toLocaleString('es-BO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

/** Campo de CSV con comillas cuando hace falta (y sin fórmulas que una planilla ejecutaría). */
export function campoCsv(v: string | number | null | undefined): string {
  let t = v == null ? '' : String(v);
  if (/^[=+\-@]/.test(t)) t = `'${t}`;
  return /[";\n,]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

export function csv(columnas: string[], filas: (string | number | null)[][]): string {
  return [columnas, ...filas].map((f) => f.map(campoCsv).join(';')).join('\n');
}
