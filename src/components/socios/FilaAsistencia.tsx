import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Asistencia } from '../../db/asistencias';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa } from '../ui';
import { FotoSocio } from './FotoSocio';

/** «07:45» en la hora local. */
export const horaLocal = (iso: string) => {
  const f = new Date(iso);
  return `${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}`;
};

/** Fila de una asistencia: foto, socio, hora y si fue con QR o manual. */
export function FilaAsistencia({ a, onPress, sinNombre }: { a: Asistencia; onPress?: () => void; sinNombre?: boolean }) {
  const pal = usePaleta();
  const contenido = (
    <>
      {sinNombre ? (
        <View className="h-[44px] w-[44px] items-center justify-center rounded-pildora bg-marca-suave">
          <Ionicons name="barbell" size={20} color={pal.acento} />
        </View>
      ) : (
        <FotoSocio nombre={a.socio} foto={a.foto} tamano={44} />
      )}
      <View className="flex-1">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {sinNombre ? 'Asistencia registrada' : a.socio}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {a.origen === 'qr' ? 'Con el carnet QR' : 'Ingreso manual'}
          {a.registrado_por ? ` · registró ${a.registrado_por}` : ''}
        </Text>
      </View>
      <View className="flex-row items-center gap-xs rounded-pildora bg-exito-suave px-m py-[5px]">
        <Ionicons name={a.origen === 'qr' ? 'qr-code' : 'keypad'} size={13} color={pal.exito} />
        <Text className="font-extra text-[13px] text-exito dark:text-exito-claro">{horaLocal(a.fecha)}</Text>
      </View>
    </>
  );
  if (!onPress) return <View className="min-h-[56px] flex-row items-center gap-m py-s">{contenido}</View>;
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${a.socio}, ${horaLocal(a.fecha)}`} className="min-h-[56px] flex-row items-center gap-m py-s">
      {contenido}
    </Pulsa>
  );
}
