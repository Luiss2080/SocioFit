/**
 * Reglas de las membresías (HU-01, HU-03, HU-05). Lógica pura, sin base de datos, con pruebas en Jest.
 * Fechas en texto ISO (AAAA-MM-DD).
 */
import { diasEntre, sumarDias } from './fechas';

export type TipoPlan = 'mensual' | 'trimestral' | 'clases' | 'anual';
export const TIPOS_PLAN: { valor: TipoPlan; texto: string; dias: number }[] = [
  { valor: 'mensual', texto: 'Mensual', dias: 30 },
  { valor: 'trimestral', texto: 'Trimestral', dias: 90 },
  { valor: 'clases', texto: 'Por clases', dias: 60 },
  { valor: 'anual', texto: 'Anual', dias: 365 },
];
export const nombreTipoPlan = (t: string) => TIPOS_PLAN.find((x) => x.valor === t)?.texto ?? 'Plan';

/** Estado visible de una membresía. */
export type EstadoMembresia = 'activa' | 'por_vencer' | 'vencida' | 'congelada' | 'sin_clases' | 'anulada' | 'futura';

export type DatosMembresia = { desde: string; hasta: string; estado: string; clases_total?: number | null; clases_usadas?: number | null };

/** Días de aviso antes del vencimiento (HU-01: «quién vence en 7 días»). */
export const DIAS_AVISO = 7;

export function estadoMembresia(m: DatosMembresia, hoy: string): EstadoMembresia {
  if (m.estado === 'anulada') return 'anulada';
  if (m.estado === 'congelada') return 'congelada';
  if (m.desde > hoy) return 'futura';
  if (m.hasta < hoy) return 'vencida';
  if (m.clases_total != null && (m.clases_usadas ?? 0) >= m.clases_total) return 'sin_clases';
  if (diasEntre(hoy, m.hasta) <= DIAS_AVISO - 1) return 'por_vencer';
  return 'activa';
}

/** Días que faltan para vencer (0 = vence hoy; negativo = ya venció). */
export const diasParaVencer = (hasta: string, hoy: string) => diasEntre(hoy, hasta);

/** Puede entrar al gimnasio con este estado. */
export const permiteIngreso = (e: EstadoMembresia) => e === 'activa' || e === 'por_vencer';

export const PRESENTACION_ESTADO: Record<EstadoMembresia, { texto: string; tono: 'exito' | 'aviso' | 'peligro' | 'hielo' | 'alerta' | 'neutro' | 'marca' }> = {
  activa: { texto: 'Al día', tono: 'exito' },
  por_vencer: { texto: 'Por vencer', tono: 'aviso' },
  vencida: { texto: 'Vencida', tono: 'peligro' },
  congelada: { texto: 'Congelada', tono: 'hielo' },
  sin_clases: { texto: 'Sin clases', tono: 'alerta' },
  anulada: { texto: 'Anulada', tono: 'neutro' },
  futura: { texto: 'Empieza pronto', tono: 'marca' },
};

/**
 * RP-01: renovar antes extiende desde el vencimiento actual. Si la membresía vigente todavía no venció,
 * la nueva empieza el día siguiente a su vencimiento (no se pierden días pagados); si ya venció, empieza hoy.
 */
export function calcularRenovacion(actualHasta: string | null, hoy: string, dias: number): { desde: string; hasta: string; extendida: boolean } {
  if (!Number.isInteger(dias) || dias < 1) throw new Error('La duración del plan debe ser de al menos 1 día');
  const extendida = !!actualHasta && actualHasta >= hoy;
  const desde = extendida ? sumarDias(actualHasta!, 1) : hoy;
  return { desde, hasta: sumarDias(desde, dias - 1), extendida };
}

/** Máximo de días que se puede congelar una membresía de una vez. */
export const MAX_CONGELAR = 60;

/** Valida un congelamiento: solo membresías vigentes, de 1 a 60 días. */
export function validarCongelar(m: DatosMembresia, hoy: string, dias: number): string | null {
  const e = estadoMembresia(m, hoy);
  if (e === 'congelada') return 'La membresía ya está congelada';
  if (e === 'vencida' || e === 'anulada') return 'Solo se congela una membresía vigente';
  if (!Number.isInteger(dias) || dias < 1) return 'Escribe cuántos días (al menos 1)';
  if (dias > MAX_CONGELAR) return `Se puede congelar hasta ${MAX_CONGELAR} días de una vez`;
  return null;
}

/**
 * Al descongelar, el vencimiento se corre los días que estuvo congelada (los días pagados no se pierden).
 * Se cuentan días completos desde que se congeló hasta hoy, como mínimo 0.
 */
export function vencimientoAlDescongelar(hasta: string, congeladaDesde: string, hoy: string): { hasta: string; dias: number } {
  const dias = Math.max(0, diasEntre(congeladaDesde, hoy));
  return { hasta: sumarDias(hasta, dias), dias };
}

/** Precio por día de un plan, para comparar planes. */
export const precioPorDia = (precio: number, dias: number) => (dias > 0 ? Math.round((precio / dias) * 100) / 100 : 0);

/** Validación del formulario de plan. */
export function validarPlan(p: { nombre: string; precio: string; dias: string; tipo: TipoPlan; clases: string }): Partial<Record<'nombre' | 'precio' | 'dias' | 'clases', string>> {
  const e: Partial<Record<'nombre' | 'precio' | 'dias' | 'clases', string>> = {};
  if (!p.nombre.trim()) e.nombre = 'Completa este campo';
  else if (p.nombre.trim().length > 40) e.nombre = 'Usa como máximo 40 caracteres';
  const precio = Number(p.precio.replace(',', '.'));
  if (!p.precio.trim()) e.precio = 'Completa este campo';
  else if (!Number.isFinite(precio) || precio < 0) e.precio = 'Escribe un monto mayor o igual a 0';
  const dias = Number(p.dias);
  if (!p.dias.trim()) e.dias = 'Completa este campo';
  else if (!Number.isInteger(dias) || dias < 1 || dias > 730) e.dias = 'Escribe de 1 a 730 días';
  if (p.tipo === 'clases') {
    const c = Number(p.clases);
    if (!p.clases.trim()) e.clases = 'Completa este campo';
    else if (!Number.isInteger(c) || c < 1 || c > 200) e.clases = 'Escribe de 1 a 200 clases';
  }
  return e;
}
