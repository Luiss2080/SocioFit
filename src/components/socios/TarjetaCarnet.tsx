import { Image, View } from 'react-native';

import type { SocioResumen } from '../../db/socios';
import { fechaCorta } from '../../lib/fechas';
import { PRESENTACION_ESTADO } from '../../lib/membresias';
import { imagenes } from '../../ui/imagenes';
import { degradados } from '../../ui/tokens';
import { CodigoQR } from '../carnet/CodigoQR';
import { Text } from '../Texto';
import { FondoDegradado } from '../ui';
import { FotoSocio } from './FotoSocio';

type Props = { socio: SocioResumen; gimnasio: string; qr: string; tamanoQR?: number };

/** Carnet digital del socio: franja de marca con su foto y datos, y el QR firmado para el ingreso. */
export function TarjetaCarnet({ socio: s, gimnasio, qr, tamanoQR = 190 }: Props) {
  const estado = s.estado === 'sin_plan' ? 'Sin plan' : PRESENTACION_ESTADO[s.estado].texto;
  return (
    <View className="w-full max-w-[400px] self-center overflow-hidden rounded-tarjeta bg-superficie shadow-tarjeta" accessibilityLabel={`Carnet de ${s.nombre}, código ${s.codigo_qr}`}>
      <View className="gap-m overflow-hidden px-xl pb-[54px] pt-l">
        <FondoDegradado colores={degradados.boton} />
        <View className="flex-row items-center gap-s">
          <Image source={imagenes.logo} style={{ width: 34, height: 34, borderRadius: 10 }} accessibilityIgnoresInvertColors />
          <Text className="flex-1 font-extra text-[15px] text-white" numberOfLines={1}>
            {gimnasio}
          </Text>
          <Text className="rounded-pildora bg-white/20 px-m py-[3px] font-extra text-[11.5px] uppercase tracking-[1px] text-white">Socio</Text>
        </View>
        <View className="flex-row items-center gap-m">
          <FotoSocio nombre={s.nombre} foto={s.foto} tamano={72} borde />
          <View className="flex-1 gap-[2px]">
            <Text className="font-extra text-[21px] leading-[26px] text-white" numberOfLines={2}>
              {s.nombre}
            </Text>
            <Text className="font-extra text-[15px] tracking-[2px] text-white/90">{s.codigo_qr}</Text>
          </View>
        </View>
      </View>
      <View className="-mt-[40px] items-center gap-m px-xl pb-xl">
        <View className="rounded-[22px] bg-white p-xs shadow-tarjeta">
          <CodigoQR valor={qr} tamano={tamanoQR} etiqueta={`QR del carnet de ${s.nombre}`} />
        </View>
        <View className="w-full flex-row gap-s">
          <Dato titulo="Plan" valor={s.plan ?? 'Sin plan'} />
          <Dato titulo="Vence" valor={s.hasta ? fechaCorta(s.hasta) : '—'} />
          <Dato titulo="Estado" valor={estado} />
        </View>
        {s.clases_total != null ? <Text className="text-[13px] text-gris">{Math.max(0, s.clases_total - s.clases_usadas)} de {s.clases_total} clases disponibles</Text> : null}
      </View>
    </View>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <View className="flex-1 items-center rounded-boton bg-fondo px-xs py-s">
      <Text className="text-[11.5px] text-gris">{titulo}</Text>
      <Text className="text-center font-extra text-[13.5px] text-tinta" numberOfLines={1}>
        {valor}
      </Text>
    </View>
  );
}
