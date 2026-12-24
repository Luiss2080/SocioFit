import { Ionicons } from '@expo/vector-icons';
import { Image, View } from 'react-native';

import type { Plan } from '../../db/membresias';
import { bs } from '../../lib/informes';
import { nombreTipoPlan } from '../../lib/membresias';
import { imagenPlan } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa } from '../ui';

/** Tarjeta de un plan del catálogo: ilustración, nombre, precio, duración y clases. */
export function TarjetaPlan({ plan: p, elegido, onPress, onLargo }: { plan: Plan; elegido?: boolean; onPress: () => void; onLargo?: () => void }) {
  const pal = usePaleta();
  return (
    <Pulsa
      onPress={onPress}
      onLongPress={onLargo}
      accessibilityLabel={`${p.nombre}, ${bs(p.precio)}, ${p.dias} días`}
      accessibilityState={{ selected: !!elegido }}
      className={`flex-row items-center gap-m rounded-boton border-[1.5px] p-m ${elegido ? 'border-marca bg-marca-suave' : 'border-linea bg-superficie'} ${p.activo ? '' : 'opacity-60'}`}
    >
      <Image source={imagenPlan(p.tipo)} style={{ width: 58, height: 58 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      <View className="flex-1 gap-[2px]">
        <Text className="font-extra text-[15.5px] text-tinta" numberOfLines={1}>
          {p.nombre}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {nombreTipoPlan(p.tipo)} · {p.dias} días{p.clases ? ` · ${p.clases} clases` : ''}
          {p.activo ? '' : ' · archivado'}
        </Text>
        <Text className="font-extra text-[16px] text-acento">{bs(p.precio)}</Text>
      </View>
      {elegido ? <Ionicons name="checkmark-circle" size={24} color={pal.acento} /> : <Ionicons name="ellipse-outline" size={24} color={pal.linea} />}
    </Pulsa>
  );
}
