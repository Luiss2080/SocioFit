import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaSocio, textoVence } from '../src/components/socios/FilaSocio';
import { useMenuSocio } from '../src/components/socios/useMenuSocio';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Cargando, Chips, EncabezadoApp, FilaDeslizable, Hoja, Pantalla, Separador, TituloSeccion } from '../src/components/ui';
import { listarSocios, type SocioResumen } from '../src/db/socios';
import { diasEntre } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Filtro = 'por_vencer' | 'vencida' | 'congelada' | 'mes';
const FILTROS: Filtro[] = ['por_vencer', 'vencida', 'congelada', 'mes'];

/** Vencimientos con filtros (HU-01): quién vence en 7 días, quién ya venció, congelados y el mes. Deslizar para renovar. */
export default function Vencimientos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const params = useLocalSearchParams<{ filtro?: string }>();
  const { esTablet } = useDiseno();
  const [lista, setLista] = useState<SocioResumen[] | null>(null);
  const [error, setError] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>(FILTROS.includes(params.filtro as Filtro) ? (params.filtro as Filtro) : 'por_vencer');
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setError(false);
    try {
      setLista(await listarSocios(db));
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db]);
  const menu = useMenuSocio(cargar);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const grupos = useMemo(() => {
    const l = lista ?? [];
    const porVencer = l.filter((s) => s.estado === 'por_vencer').sort((a, b) => (a.hasta ?? '').localeCompare(b.hasta ?? ''));
    const vencidos = l.filter((s) => s.estado === 'vencida' || s.estado === 'sin_clases').sort((a, b) => (b.hasta ?? '').localeCompare(a.hasta ?? ''));
    const congelados = l.filter((s) => s.estado === 'congelada');
    const mes = l.filter((s) => s.hasta && s.hasta.slice(0, 7) === hoy.slice(0, 7)).sort((a, b) => (a.hasta ?? '').localeCompare(b.hasta ?? ''));
    return { por_vencer: porVencer, vencida: vencidos, congelada: congelados, mes };
  }, [lista, hoy]);

  const actual = grupos[filtro];
  const textos: Record<Filtro, { titulo: string; vacio: string; sub: string }> = {
    por_vencer: { titulo: 'Vencen en 7 días', sub: 'Avísales y cobra la renovación', vacio: 'Nadie vence en los próximos 7 días.' },
    vencida: { titulo: 'Ya vencieron', sub: 'No pueden entrar hasta renovar', vacio: 'No hay membresías vencidas. Todos al día.' },
    congelada: { titulo: 'Congelados', sub: 'No alertan y no pueden entrar', vacio: 'No hay membresías congeladas.' },
    mes: { titulo: 'Vencen este mes', sub: 'Todas las membresías que terminan en el mes', vacio: 'Ninguna membresía vence este mes.' },
  };

  const fila = (s: SocioResumen) => {
    const dias = s.hasta ? diasEntre(hoy, s.hasta) : 0;
    const detalle = `${s.plan ?? 'Sin plan'} · ${textoVence(s.hasta, hoy)}`;
    const contenido = <FilaSocio socio={s} detalle={detalle} onPress={() => router.push(`/socio/${s.id}`)} onLargo={() => menu(s)} />;
    if (!puede('cobrar')) return contenido;
    return (
      <FilaDeslizable
        acciones={[
          { texto: 'Renovar', icono: 'refresh-circle', color: pal.exito, onPress: () => router.push(`/renovar/${s.id}`) },
          ...(s.telefono && dias < 0 ? [{ texto: 'Escribir', icono: 'logo-whatsapp' as const, color: pal.acento, onPress: () => router.push(`/mensaje-recuperacion?socio=${s.id}`) }] : []),
        ]}
      >
        {contenido}
      </FilaDeslizable>
    );
  };

  const refresco = (
    <RefreshControl
      refreshing={refrescando}
      onRefresh={async () => {
        setRefrescando(true);
        await cargar();
        setRefrescando(false);
      }}
      tintColor={pal.acento}
    />
  );
  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Vencimientos" subtitulo="Cobra las renovaciones a tiempo" />} barra="vencimientos" refreshControl={refresco}>
      <Aparece>
        <Hoja relleno={12}>
          <Chips<Filtro>
            etiqueta="Filtrar vencimientos"
            deslizable={!esTablet}
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'por_vencer', texto: 'Vencen en 7 días', icono: 'time-outline', contador: grupos.por_vencer.length },
              { valor: 'vencida', texto: 'Vencidos', icono: 'close-circle-outline', contador: grupos.vencida.length },
              { valor: 'congelada', texto: 'Congelados', icono: 'snow-outline', contador: grupos.congelada.length },
              { valor: 'mes', texto: 'Este mes', icono: 'calendar-outline', contador: grupos.mes.length },
            ]}
          />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer las membresías. Intenta de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={5} />
      ) : actual.length === 0 ? (
        <Aparece indice={1}>
          <Aviso titulo={textos[filtro].titulo} mensaje={textos[filtro].vacio} imagen={imagenes.vacios.vencimientos} />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo={textos[filtro].titulo} subtitulo={textos[filtro].sub} />
            {puede('cobrar') ? <Text className="pb-s text-[12.5px] text-gris">Desliza una fila a la izquierda para renovar o escribir.</Text> : null}
            {actual.map((s, i) => (
              <View key={s.id}>
                {i > 0 ? <Separador /> : null}
                {fila(s)}
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
