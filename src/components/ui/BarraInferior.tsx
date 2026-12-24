import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useSesion } from '../../auth';
import { colores } from '../../theme';
import { degradados } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado } from './FondoDegradado';
import { Pulsa } from './Pulsa';

type Item = { clave: string; titulo: string; icono: keyof typeof Ionicons.glyphMap; iconoActivo: keyof typeof Ionicons.glyphMap; ruta: Href };

const INICIO: Item = { clave: 'inicio', titulo: 'Inicio', icono: 'home-outline', iconoActivo: 'home', ruta: '/' };
const CUENTA: Item = { clave: 'ajustes', titulo: 'Cuenta', icono: 'person-circle-outline', iconoActivo: 'person-circle', ruta: '/ajustes' };
/** Equipo del gimnasio: socios y vencimientos; el socio ve sus asistencias y pagos. */
const EQUIPO: [Item[], Item[]] = [
  [INICIO, { clave: 'socios', titulo: 'Socios', icono: 'people-outline', iconoActivo: 'people', ruta: '/socios' }],
  [{ clave: 'vencimientos', titulo: 'Vencen', icono: 'calendar-outline', iconoActivo: 'calendar', ruta: '/membresias-y-vencimientos' }, CUENTA],
];
const SOCIO: [Item[], Item[]] = [
  [INICIO, { clave: 'historial', titulo: 'Asistencias', icono: 'time-outline', iconoActivo: 'time', ruta: '/historial' }],
  [{ clave: 'pagos', titulo: 'Pagos', icono: 'receipt-outline', iconoActivo: 'receipt', ruta: '/pagos' }, CUENTA],
];

/** Alto de la barra y cuánto sobresale el botón central. */
const ALTO_BARRA = 66;
const SOBRESALE = 26;
export const ALTO_TOTAL_BARRA = ALTO_BARRA + SOBRESALE;

/** Barra inferior oscura con botón central elevado (como «Pagar» en CrucePass): escanear o, para el socio, su carnet. */
export function BarraInferior({ activa }: { activa: string }) {
  const { usuario } = useSesion();
  const esSocio = usuario?.rol === 'socio';
  const [IZQUIERDA, DERECHA] = esSocio ? SOCIO : EQUIPO;
  const item = (i: Item) => {
    const esActiva = i.clave === activa;
    return (
      <Pressable
        key={i.clave}
        accessibilityRole="tab"
        accessibilityLabel={i.titulo}
        accessibilityState={{ selected: esActiva }}
        onPress={() => {
          if (!esActiva) router.navigate(i.ruta);
        }}
        className="h-[66px] flex-1 items-center justify-center gap-[3px]"
      >
        <Ionicons name={esActiva ? i.iconoActivo : i.icono} size={24} color={esActiva ? colores.claro : '#CBD5E1'} />
        <Text className={`text-[12px] ${esActiva ? 'font-extra text-marca-claro' : 'font-media text-slate-300'}`} numberOfLines={1}>
          {i.titulo}
        </Text>
      </Pressable>
    );
  };

  return (
    <View className="mx-m h-[92px]" accessibilityRole="tablist">
      <View className="absolute inset-x-0 bottom-0 h-[66px] rounded-[28px] bg-marca-oscuro shadow-barra">
        <FondoDegradado colores={degradados.oscuro} radio={28} direccion="vertical" />
      </View>
      <View className="flex-1 flex-row items-end px-[6px]">
        {IZQUIERDA.map(item)}
        <Pulsa accessibilityLabel={esSocio ? 'Mi carnet' : 'Escanear carnet'} onPress={() => router.push(esSocio ? '/carnet' : '/ingreso-qr')} className="h-[92px] flex-[1.15] items-center justify-end gap-[3px] pb-[9px]">
          <View className="h-[62px] w-[62px] items-center justify-center rounded-pildora border-4 border-fondo bg-marca shadow-flotante">
            <FondoDegradado colores={degradados.icono} radio={31} />
            <Ionicons name={esSocio ? 'id-card' : 'qr-code'} size={28} color={colores.blanco} />
          </View>
          <Text className="font-extra text-[12px] text-marca-claro">{esSocio ? 'Carnet' : 'Escanear'}</Text>
        </Pulsa>
        {DERECHA.map(item)}
      </View>
    </View>
  );
}
