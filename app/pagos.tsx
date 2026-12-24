import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { useRecibo } from '../src/components/socios/useRecibo';
import { Text } from '../src/components/Texto';
import { useSocioDeCuenta } from '../src/components/useSocioDeCuenta';
import { Aparece, Aviso, Buscador, Cargando, Chips, ContadorMonto, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { anularPago, listarPagos, METODOS_PAGO, nombreMetodo, restaurarPago, type Pago } from '../src/db/membresias';
import { fechaCorta, inicioMes, sumarDias, tituloDia } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { bs } from '../src/lib/informes';
import { sinTildes } from '../src/lib/filtros';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Periodo = 'mes' | '30' | 'todo';

/** Pagos cobrados: total del período, filtros por período y forma de pago, buscador, agrupado por día y recibo. */
export default function Pagos() {
  const db = useSQLiteContext();
  const { socio: socioParam } = useLocalSearchParams<{ socio?: string }>();
  const { puede, usuario } = useSesion();
  const { opciones, toast } = useDialogos();
  const recibo = useRecibo();
  const propio = useSocioDeCuenta();
  const esSocio = usuario?.rol === 'socio';
  const socioId = esSocio ? propio : socioParam ? Number(socioParam) : null;
  const [lista, setLista] = useState<Pago[] | null>(null);
  const [periodo, setPeriodo] = useState<Periodo>(esSocio || socioParam ? 'todo' : 'mes');
  const [metodo, setMetodo] = useState('');
  const [texto, setTexto] = useState('');
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    if (socioId === undefined) return;
    if (esSocio && socioId === null) return setLista([]);
    const desde = periodo === 'mes' ? inicioMes(hoy) : periodo === '30' ? sumarDias(hoy, -29) : undefined;
    setLista(await listarPagos(db, { socioId: socioId ?? undefined, desde }));
  }, [db, socioId, esSocio, periodo, hoy]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const filtrados = useMemo(() => {
    const q = sinTildes(texto.trim());
    return (lista ?? []).filter((p) => (!metodo || p.metodo === metodo) && (!q || sinTildes(`${p.socio} ${p.concepto}`).includes(q)));
  }, [lista, metodo, texto]);
  const total = filtrados.filter((p) => !p.anulado).reduce((s, p) => s + p.monto, 0);
  const grupos = useMemo(() => {
    const m = new Map<string, Pago[]>();
    for (const p of filtrados) {
      const d = hoyISO(new Date(p.fecha));
      m.set(d, [...(m.get(d) ?? []), p]);
    }
    return [...m.entries()];
  }, [filtrados]);

  function menu(p: Pago) {
    opciones(p.concepto, [
      { icono: 'document-text', texto: 'Ver recibo en PDF', onPress: () => void recibo(p) },
      ...(!esSocio ? [{ icono: 'person' as const, texto: 'Ver ficha del socio', onPress: () => router.push(`/socio/${p.socio_id}`) }] : []),
      ...(puede('anular_pago') && !p.anulado
        ? [{ icono: 'close-circle' as const, texto: 'Anular pago', peligro: true, onPress: async () => { await anularPago(db, p.id); await cargar(); toast({ texto: 'Pago anulado', icono: 'close-circle', accion: { texto: 'Deshacer', onPress: async () => { await restaurarPago(db, p.id); await cargar(); } } }); } }]
        : []),
    ], `${p.socio} · ${fechaCorta(p.fecha)}`);
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo={esSocio ? 'Mis pagos' : 'Pagos'} subtitulo={esSocio ? 'Tus renovaciones y recibos' : 'Lo cobrado en la recepción'} onAtras={esSocio ? undefined : () => (router.canGoBack() ? router.back() : router.replace('/'))} />} barra={esSocio ? 'pagos' : undefined}>
      <Aparece>
        <Hoja relleno={espacios.l} curva className="gap-m">
          <Text className="text-[13px] text-gris">{periodo === 'mes' ? 'Cobrado este mes' : periodo === '30' ? 'Cobrado en 30 días' : esSocio ? 'Pagaste en total' : 'Cobrado en total'}</Text>
          <ContadorMonto valor={total} formato={bs} className="font-extra text-[30px] text-acento" />
          <Chips<Periodo> etiqueta="Período" valor={periodo} onCambiar={setPeriodo} opciones={[{ valor: 'mes', texto: 'Este mes' }, { valor: '30', texto: '30 días' }, { valor: 'todo', texto: 'Todo' }]} />
          {!esSocio ? (
            <>
              <Chips<string> etiqueta="Forma de pago" deslizable valor={metodo} onCambiar={(v) => setMetodo(v === metodo ? '' : v)} opciones={[{ valor: '', texto: 'Todas' }, ...METODOS_PAGO.map((m) => ({ valor: m.valor, texto: m.texto, icono: `${m.icono}-outline` as const }))]} />
              <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por socio o concepto" />
            </>
          ) : null}
        </Hoja>
      </Aparece>
      {!lista ? (
        <Cargando filas={5} />
      ) : filtrados.length === 0 ? (
        <Aviso titulo="Sin pagos" mensaje={texto || metodo ? 'Nadie con esos filtros.' : 'No hay pagos en este período.'} imagen={imagenes.vacios.pagos} />
      ) : (
        grupos.map(([dia, pagos], g) => (
          <Aparece key={dia} indice={1 + Math.min(g, 4)}>
            <Hoja relleno={espacios.l}>
              <TituloSeccion titulo={tituloDia(dia, hoy)} subtitulo={bs(pagos.filter((p) => !p.anulado).reduce((s, p) => s + p.monto, 0))} />
              {pagos.map((p, i) => (
                <View key={p.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono={p.anulado ? 'close-circle' : 'receipt'}
                    texto={esSocio ? p.concepto : p.socio}
                    detalle={`${esSocio ? '' : `${p.concepto} · `}${nombreMetodo(p.metodo)}${p.anulado ? ' · anulado' : ''}`}
                    derecha={<Text className={`font-extra text-[15px] ${p.anulado ? 'text-gris line-through' : 'text-tinta'}`}>{bs(p.monto)}</Text>}
                    onPress={() => menu(p)}
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
    </Pantalla>
  );
}
