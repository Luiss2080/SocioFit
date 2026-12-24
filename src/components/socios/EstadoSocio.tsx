import type { Ionicons } from '@expo/vector-icons';

import type { EstadoMembresia } from '../../lib/membresias';
import { PRESENTACION_ESTADO } from '../../lib/membresias';
import { Insignia } from '../ui';

const ICONOS: Record<EstadoMembresia | 'sin_plan', keyof typeof Ionicons.glyphMap> = {
  activa: 'checkmark-circle',
  por_vencer: 'time',
  vencida: 'close-circle',
  congelada: 'snow',
  sin_clases: 'alert-circle',
  anulada: 'remove-circle',
  futura: 'calendar',
  sin_plan: 'help-circle',
};

/** Insignia del estado de la membresía (al día, por vencer, vencida, congelada…). */
export function EstadoSocio({ estado }: { estado: EstadoMembresia | 'sin_plan' }) {
  const p = estado === 'sin_plan' ? { texto: 'Sin plan', tono: 'neutro' as const } : PRESENTACION_ESTADO[estado];
  return <Insignia texto={p.texto} tono={p.tono} icono={ICONOS[estado]} />;
}
