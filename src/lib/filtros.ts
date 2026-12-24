/** Filtros y orden de la lista de socios. Lógica pura con pruebas. */
import type { EstadoMembresia } from './membresias';

export type FiltroEstado = 'todos' | 'activa' | 'por_vencer' | 'vencida' | 'congelada' | 'sin_plan' | 'favoritos';
export type OrdenSocios = 'nombre' | 'vence' | 'ultima' | 'recientes';

type SocioFiltrable = { nombre: string; codigo_qr: string; telefono: string | null; documento: string | null; estado: EstadoMembresia | 'sin_plan'; hasta: string | null; ultima: string | null; favorito: number; id: number };

export const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function coincideEstado(estado: SocioFiltrable['estado'], filtro: FiltroEstado): boolean {
  if (filtro === 'todos' || filtro === 'favoritos') return true;
  if (filtro === 'activa') return estado === 'activa' || estado === 'futura';
  if (filtro === 'vencida') return estado === 'vencida' || estado === 'sin_clases';
  if (filtro === 'sin_plan') return estado === 'sin_plan' || estado === 'anulada';
  return estado === filtro;
}

export function filtrarSocios<T extends SocioFiltrable>(lista: T[], f: { texto: string; estado: FiltroEstado; orden: OrdenSocios }): T[] {
  const q = sinTildes(f.texto.trim());
  const filtrados = lista.filter((s) => {
    if (f.estado === 'favoritos' && !s.favorito) return false;
    if (!coincideEstado(s.estado, f.estado)) return false;
    if (!q) return true;
    return sinTildes(`${s.nombre} ${s.codigo_qr} ${s.telefono ?? ''} ${s.documento ?? ''}`).includes(q);
  });
  const orden: Record<OrdenSocios, (a: T, b: T) => number> = {
    nombre: (a, b) => a.nombre.localeCompare(b.nombre),
    vence: (a, b) => (a.hasta ?? '9999').localeCompare(b.hasta ?? '9999'),
    ultima: (a, b) => (b.ultima ?? '').localeCompare(a.ultima ?? ''),
    recientes: (a, b) => b.id - a.id,
  };
  return filtrados.sort(orden[f.orden]);
}

export function contarEstados(lista: SocioFiltrable[]): Record<FiltroEstado, number> {
  const c: Record<FiltroEstado, number> = { todos: lista.length, activa: 0, por_vencer: 0, vencida: 0, congelada: 0, sin_plan: 0, favoritos: 0 };
  for (const s of lista) {
    for (const k of ['activa', 'por_vencer', 'vencida', 'congelada', 'sin_plan'] as const) if (coincideEstado(s.estado, k)) c[k]++;
    if (s.favorito) c.favoritos++;
  }
  return c;
}
