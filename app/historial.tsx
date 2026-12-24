import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaAsistencia, horaLocal } from '../src/components/socios/FilaAsistencia';
import { Text } from '../src/components/Texto';
import { useSocioDeCuenta } from '../src/components/useSocioDeCuenta';
import { Aparece, Aviso, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, VerMas, useDialogos } from '../src/components/ui';
import { borrarAsistencia, listarAsistencias, type Asistencia } from '../src/db/asistencias';
import { sumarDias, tituloDia } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { sinTildes } from '../src/lib/filtros';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Periodo = 'hoy' | '7' | '30' | '90';
const DIAS: Record<Periodo, number> = { hoy: 1, '7': 7, '30': 30, '90': 90 };
const TANDA = 60;

/** Historial de asistencias agrupado por día: período, origen (QR o manual), buscador y «Ver más». */
export default function Historial() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { socio: socioParam } = useLocalSearchParams<{ socio?: string }>();
  const { usuario, puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const esSocio = usuario?.rol === 'socio';
  const propio = useSocioDeCuenta();
  const socioId = esSocio ? propio : socioParam ? Number(socioParam) : null;
  const [lista, setLista] = useState<Asistencia[] | null>(null);
  const [periodo, setPeriodo] = useState<Periodo>(esSocio || socioParam ? '90' : '7');
  const [origen, setOrigen] = useState('');
  const [texto, setTexto] = useState('');
  const [mostrar, setMostrar] = useState(TANDA);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    if (socioId === undefined) return;
    if (esSocio && socioId === null) return setLista([]);
    setLista(await listarAsistencias(db, { socioId: socioId ?? undefined, desde: `${sumarDias(hoy, -(DIAS[periodo] - 1))}T00:00`, limite: 2000 }));
  }, [db, socioId, esSocio, periodo, hoy]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const filtradas = useMemo(() => {
    const q = sinTildes(texto.trim());
    return (lista ?? []).filter((a) => (!origen || a.origen === origen) && (!q || sinTildes(`${a.socio} ${a.codigo_qr}`).includes(q)));
  }, [lista, origen, texto]);
  const grupos = useMemo(() => {
    const m = new Map<string, Asistencia[]>();
    for (const a of filtradas.slice(0, mostrar)) {
      const d = hoyISO(new Date(a.fecha));
      m.set(d, [...(m.get(d) ?? []), a]);
    }
    return [...m.entries()];
  }, [filtradas, mostrar]);

  function menu(a: Asistencia) {
    if (esSocio) return;
    opciones(`${a.socio} · ${horaLocal(a.fecha)}`, [
      { icono: 'person', texto: 'Ver ficha del socio', onPress: () => router.push(`/socio/${a.socio_id}`) },
      ...(puede('configurar')
        ? [{
            icono: 'trash' as const,
            texto: 'Borrar asistencia',
            detalle: 'Si se registró por error',
            peligro: true,
            onPress: async () => {
              if (!(await confirmar({ titulo: '¿Borrar esta asistencia?', mensaje: 'Si era de un plan por clases, la clase vuelve a quedar disponible.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
              await borrarAsistencia(db, a.id);
              await cargar();
              toast({ texto: 'Asistencia borrada', icono: 'trash' });
            },
          }]
        : []),
    ]);
  }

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
    <Pantalla
      encabezado={<EncabezadoApp titulo={esSocio ? 'Mis asistencias' : 'Asistencias'} subtitulo={lista ? `${filtradas.length} en el período` : 'Quién vino y cuándo'} onAtras={esSocio ? undefined : () => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      barra={esSocio ? 'historial' : undefined}
      refreshControl={refresco}
    >
      <Aparece>
        <Hoja relleno={12} className="gap-s">
          {!esSocio && !socioParam ? <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por socio o código" /> : null}
          <Chips<Periodo> etiqueta="Período" valor={periodo} onCambiar={(v) => { setPeriodo(v); setMostrar(TANDA); }} opciones={[{ valor: 'hoy', texto: 'Hoy' }, { valor: '7', texto: '7 días' }, { valor: '30', texto: '30 días' }, { valor: '90', texto: '90 días' }]} />
          {!esSocio ? <Chips<string> etiqueta="Origen" valor={origen} onCambiar={(v) => setOrigen(v === origen ? '' : v)} opciones={[{ valor: '', texto: 'Todos' }, { valor: 'qr', texto: 'Con QR', icono: 'qr-code-outline' }, { valor: 'manual', texto: 'Manual', icono: 'keypad-outline' }]} /> : null}
        </Hoja>
      </Aparece>
      {!lista ? (
        <Cargando filas={6} />
      ) : filtradas.length === 0 ? (
        <Aviso titulo="Sin asistencias" mensaje={esSocio ? 'Muestra tu carnet en la recepción para registrar tu visita.' : 'No hay asistencias con esos filtros.'} imagen={imagenes.vacios.asistencias} accion={esSocio ? 'Ver mi carnet' : undefined} iconoAccion="id-card" onAccion={() => router.push('/carnet')} />
      ) : (
        <>
          {grupos.map(([dia, items], g) => (
            <Aparece key={dia} indice={1 + Math.min(g, 4)}>
              <Hoja relleno={espacios.l}>
                <TituloSeccion titulo={tituloDia(dia, hoy)} subtitulo={`${items.length} ${items.length === 1 ? 'asistencia' : 'asistencias'}`} />
                {items.map((a, i) => (
                  <View key={a.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaAsistencia a={a} sinNombre={esSocio} onPress={esSocio ? undefined : () => menu(a)} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ))}
          <VerMas restan={filtradas.length - Math.min(mostrar, filtradas.length)} tanda={TANDA} nombre={['asistencia', 'asistencias']} onPress={() => setMostrar((m) => m + TANDA)} />
          {esSocio ? <Text className="px-s text-center text-[12.5px] text-gris">Dos lecturas en la misma hora cuentan una vez.</Text> : null}
        </>
      )}
    </Pantalla>
  );
}
