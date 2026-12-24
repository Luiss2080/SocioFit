import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Lectura } from '../../db/asistencias';
import { fechaCorta } from '../../lib/fechas';
import { PRESENTACION_INGRESO } from '../../lib/ingreso';
import { FotoSocio } from '../socios/FotoSocio';
import { horaLocal } from '../socios/FilaAsistencia';
import { Text } from '../Texto';
import { BotonDegradado, Pulsa, useReducirMovimiento } from '../ui';

/** Fondo de pantalla completa de cada tono: se distingue de lejos, con buen contraste para el texto blanco. */
const FONDO = { exito: '#15803D', alerta: '#C2410C', peligro: '#9F1239', marca: '#7F1D1D' } as const;

type Props = { lectura: Lectura; onSiguiente: () => void; onVerSocio?: () => void; onRenovar?: () => void; cuentaAtras: number | null };

/** Resultado de la lectura a pantalla completa: color, ícono, foto del socio, motivo y qué hacer. */
export function Resultado({ lectura, onSiguiente, onVerSocio, onRenovar, cuentaAtras }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [escala] = useState(() => new Animated.Value(reducir ? 1 : 0.6));
  useEffect(() => {
    if (!reducir) Animated.spring(escala, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [escala, reducir]);

  const p = PRESENTACION_INGRESO[lectura.resultado.estado];
  const s = lectura.socio;
  const r = lectura.resultado;
  const conocido = r.estado !== 'firma' && r.estado !== 'desconocido';

  return (
    <View className="absolute inset-0 z-[10] items-center justify-center px-xl" style={{ backgroundColor: FONDO[p.tono], paddingTop: top + 16, paddingBottom: bottom + 16 }} accessibilityLiveRegion="assertive" accessibilityViewIsModal>
      <View className="w-full max-w-hoja flex-1 items-center justify-center gap-l">
        <Animated.View style={{ transform: [{ scale: escala }] }} className="h-[120px] w-[120px] items-center justify-center rounded-pildora bg-white/20">
          <Ionicons name={p.icono} size={84} color="#FFFFFF" />
        </Animated.View>
        <Text accessibilityRole="header" className="text-center font-extra text-[30px] leading-[36px] text-white">
          {p.titulo}
        </Text>
        {s && conocido ? (
          <View className="w-full flex-row items-center gap-m rounded-tarjeta bg-white/15 p-l">
            <FotoSocio nombre={s.nombre} foto={s.foto} tamano={64} borde />
            <View className="flex-1">
              <Text className="font-extra text-[19px] text-white" numberOfLines={2}>
                {s.nombre}
              </Text>
              <Text className="text-[14px] text-white/90">
                {s.codigo_qr} · {s.plan ?? 'Sin plan'}
                {s.hasta ? ` · vence ${fechaCorta(s.hasta)}` : ''}
              </Text>
            </View>
          </View>
        ) : lectura.codigo ? (
          <Text className="font-extra text-[16px] text-white/90">Código {lectura.codigo}</Text>
        ) : null}
        <Text className="text-center text-[16px] leading-[23px] text-white">{lectura.detalle}</Text>
        {r.estado === 'repetido' ? (
          <View className="items-center rounded-boton bg-black/20 px-l py-s">
            <Text className="text-[12px] text-white/85">Asistencia ya registrada a las</Text>
            <Text className="font-extra text-[20px] text-white">{horaLocal(r.ultima)}</Text>
          </View>
        ) : null}
        <Text className="text-[12px] text-white/75">Validado sin conexión en {Math.max(1, lectura.ms)} ms</Text>
      </View>
      <View className="w-full max-w-hoja gap-m">
        <Pulsa onPress={onSiguiente} accessibilityLabel={cuentaAtras ? `Siguiente, vuelve solo en ${cuentaAtras} segundos` : 'Leer el siguiente'} className="min-h-[56px] flex-row items-center justify-center gap-s rounded-boton bg-white">
          <Ionicons name="scan" size={22} color={FONDO[p.tono]} />
          <Text className="font-extra text-[17px]" style={{ color: FONDO[p.tono] }}>
            {cuentaAtras ? `Siguiente (${cuentaAtras})` : 'Leer el siguiente'}
          </Text>
        </Pulsa>
        {onRenovar && (r.estado === 'vencida' || r.estado === 'sin_clases' || r.estado === 'sin_membresia') ? <BotonDegradado texto="Renovar ahora" icono="refresh-circle-outline" variante="contorno" onPress={onRenovar} /> : null}
        {onVerSocio && s && conocido ? <BotonDegradado texto="Ver ficha del socio" icono="person-outline" variante="contorno" onPress={onVerSocio} /> : null}
      </View>
    </View>
  );
}
