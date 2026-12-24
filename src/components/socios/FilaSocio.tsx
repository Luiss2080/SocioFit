import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { SocioResumen } from '../../db/socios';
import { diasEntre, fechaCorta, hace } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa } from '../ui';
import { EstadoSocio } from './EstadoSocio';
import { FotoSocio } from './FotoSocio';

/** Texto corto de cuándo vence: «vence en 3 días», «venció hace 5 días». */
export function textoVence(hasta: string | null, hoy = hoyISO()): string {
  if (!hasta) return 'Sin membresía';
  const d = diasEntre(hoy, hasta);
  if (d === 0) return 'Vence hoy';
  if (d === 1) return 'Vence mañana';
  if (d > 1) return d <= 30 ? `Vence en ${d} días` : `Vence el ${fechaCorta(hasta)}`;
  return `Venció ${hace(-d)}`;
}

type Props = { socio: SocioResumen; onPress: () => void; onLargo?: () => void; detalle?: string };

/** Fila de un socio: foto, nombre, plan, vencimiento, última visita y estado. */
export function FilaSocio({ socio: s, onPress, onLargo, detalle }: Props) {
  const pal = usePaleta();
  const ultima = s.ultima ? hace(diasEntre(s.ultima.slice(0, 10), hoyISO())) : 'nunca vino';
  return (
    <Pulsa onPress={onPress} onLongPress={onLargo} accessibilityLabel={`${s.nombre}, ${s.plan ?? 'sin plan'}, ${textoVence(s.hasta)}`} className="min-h-[64px] flex-row items-center gap-m py-s">
      <FotoSocio nombre={s.nombre} foto={s.foto} tamano={48} apagado={s.estado === 'vencida' || s.estado === 'sin_plan'} />
      <View className="flex-1 gap-[2px]">
        <View className="flex-row items-center gap-xs">
          <Text className="flex-shrink font-extra text-[15.5px] text-tinta" numberOfLines={1}>
            {s.nombre}
          </Text>
          {s.favorito ? <Ionicons name="star" size={14} color={pal.aviso} accessibilityLabel="Favorito" /> : null}
        </View>
        <Text className="text-[13px] text-gris" numberOfLines={1}>
          {detalle ?? `${s.plan ?? 'Sin plan'} · ${textoVence(s.hasta)}`}
        </Text>
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {s.codigo_qr} · última visita {ultima}
        </Text>
      </View>
      <EstadoSocio estado={s.estado} />
    </Pulsa>
  );
}
