/** Piezas del Inicio del equipo: accesos rápidos y el panel del gimnasio con cifras animadas. */
import type { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { ScrollView, View } from 'react-native';

import type { Resumen } from '../../lib/informes';
import { bs } from '../../lib/informes';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { BarraAvance } from '../carnet/BarraAvance';
import { Text } from '../Texto';
import { AccesoRapido, BotonDegradado, ContadorMonto, Hoja, Pulsa } from '../ui';

type Acceso = { icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; ruta: Href; soloDueno?: boolean };

const ACCESOS: Acceso[] = [
  { icono: 'qr-code', titulo: 'Escanear', detalle: 'carnet', ruta: '/ingreso-qr' },
  { icono: 'calendar', titulo: 'Vencen', detalle: 'cobrar a tiempo', ruta: '/membresias-y-vencimientos' },
  { icono: 'walk', titulo: 'Inactivos', detalle: 'recuperar', ruta: '/alerta-inactividad' },
  { icono: 'person-add', titulo: 'Nuevo', detalle: 'socio', ruta: '/socio-form' },
  { icono: 'trending-up', titulo: 'Renovación', detalle: 'indicador', ruta: '/indicador-renovacion', soloDueno: true },
  { icono: 'stats-chart', titulo: 'Informes', detalle: 'PDF y CSV', ruta: '/informes', soloDueno: true },
  { icono: 'pricetags', titulo: 'Planes', detalle: 'y precios', ruta: '/planes' },
  { icono: 'receipt', titulo: 'Pagos', detalle: 'cobrados', ruta: '/pagos' },
];

export function AccesosInicio({ dueno, esTablet }: { dueno: boolean; esTablet: boolean }) {
  const lista = ACCESOS.filter((a) => dueno || !a.soloDueno);
  if (esTablet) {
    return (
      <View className="flex-row flex-wrap gap-m">
        {lista.map((a) => (
          <View key={a.titulo} className="min-w-[150px] flex-1 basis-[22%]">
            <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {lista.map((a) => (
        <View key={a.titulo} className="w-[112px]">
          <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
        </View>
      ))}
    </ScrollView>
  );
}

function Dato({ valor, texto, color, onPress }: { valor: number; texto: string; color?: string; onPress: () => void }) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${valor} ${texto}`} className="min-w-[70px] flex-1 items-center rounded-boton bg-fondo px-xs py-m">
      <ContadorMonto valor={valor} formato={(n) => String(Math.round(n))} className="font-extra text-[22px] text-tinta" style={color ? { color } : undefined} />
      <Text className="text-center text-[12px] text-gris" numberOfLines={1}>
        {texto}
      </Text>
    </Pulsa>
  );
}

type Props = { gimnasio: string; resumen: Resumen & { hoy: number; cobradoMes: number }; inactivos: number; dueno: boolean };

/** Hoja curva del gimnasio: socios al día, por vencer, vencidos, inactivos, asistencias de hoy y lo cobrado. */
export function PanelGimnasio({ gimnasio, resumen: r, inactivos, dueno }: Props) {
  const pal = usePaleta();
  const conPlan = r.total - r.sinPlan;
  const alDia = r.activos + r.porVencer;
  return (
    <Hoja relleno={espacios.xl} curva className="gap-l">
      <View className="flex-row items-start gap-m">
        <View className="flex-1 gap-xs">
          <Text className="text-[12.5px] font-negrita uppercase tracking-[0.5px] text-acento">Tu gimnasio hoy</Text>
          <Text className="font-extra text-[20px] leading-[25px] text-tinta" numberOfLines={2}>
            {gimnasio}
          </Text>
          <Text className="text-[13px] text-gris">
            {r.hoy} {r.hoy === 1 ? 'asistencia' : 'asistencias'} hoy{dueno ? ` · ${bs(r.cobradoMes)} cobrado este mes` : ''}
          </Text>
        </View>
      </View>
      <View className="gap-xs">
        <View className="flex-row items-end justify-between">
          <Text className="text-[13px] text-gris">Membresías al día</Text>
          <Text className="font-extra text-[13px] text-tinta">
            {alDia} de {conPlan}
          </Text>
        </View>
        <BarraAvance fraccion={conPlan ? alDia / conPlan : 0} color={pal.acento} />
      </View>
      <View className="flex-row gap-s">
        <Dato valor={r.activos} texto="al día" color={pal.exito} onPress={() => router.push('/socios?filtro=activa')} />
        <Dato valor={r.porVencer} texto="por vencer" color={r.porVencer ? pal.aviso : undefined} onPress={() => router.push('/membresias-y-vencimientos?filtro=por_vencer')} />
        <Dato valor={r.vencidos} texto="vencidos" color={r.vencidos ? pal.peligro : undefined} onPress={() => router.push('/membresias-y-vencimientos?filtro=vencida')} />
        <Dato valor={inactivos} texto="inactivos" color={inactivos ? pal.alerta : undefined} onPress={() => router.push('/alerta-inactividad')} />
      </View>
      <BotonDegradado texto="Escanear carnet" icono="qr-code-outline" onPress={() => router.push('/ingreso-qr')} />
    </Hoja>
  );
}
