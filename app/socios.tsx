import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaSocio } from '../src/components/socios/FilaSocio';
import { useMenuSocio } from '../src/components/socios/useMenuSocio';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, VerMas } from '../src/components/ui';
import { listarSocios, type SocioResumen } from '../src/db/socios';
import { contarEstados, filtrarSocios, type FiltroEstado, type OrdenSocios } from '../src/lib/filtros';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

const TANDA = 40;
const FILTROS: FiltroEstado[] = ['todos', 'activa', 'por_vencer', 'vencida', 'congelada', 'sin_plan', 'favoritos'];

/** Socios: buscador por nombre, código, teléfono o documento; filtros por estado; orden; páginas de 40 y menú de acciones. */
export default function Socios() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const params = useLocalSearchParams<{ filtro?: string }>();
  const { esTablet, columnas, anchoUtil } = useDiseno();
  const [lista, setLista] = useState<SocioResumen[] | null>(null);
  const [error, setError] = useState(false);
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState<FiltroEstado>(FILTROS.includes(params.filtro as FiltroEstado) ? (params.filtro as FiltroEstado) : 'todos');
  const [orden, setOrden] = useState<OrdenSocios>('nombre');
  const [mostrar, setMostrar] = useState(TANDA);
  const [refrescando, setRefrescando] = useState(false);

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

  const filtrados = useMemo(() => filtrarSocios(lista ?? [], { texto, estado, orden }), [lista, texto, estado, orden]);
  const cuenta = useMemo(() => contarEstados(lista ?? []), [lista]);
  const visibles = filtrados.slice(0, mostrar);
  const celda = esTablet ? anchoCelda(anchoUtil, Math.min(columnas, 2)) : undefined;
  const conFiltros = !!texto || estado !== 'todos';

  const encabezado = (
    <EncabezadoApp
      titulo="Socios"
      subtitulo={lista ? `${lista.length} en total · ${cuenta.activa + cuenta.por_vencer} al día` : 'Fichas, carnets y membresías'}
      acciones={puede('alta_socio') ? <BotonRedondo icono="person-add-outline" etiqueta="Nuevo socio" onPress={() => router.push('/socio-form')} /> : undefined}
    />
  );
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
  const nombres: Record<FiltroEstado, string> = { todos: 'Todos', activa: 'Al día', por_vencer: 'Por vencer', vencida: 'Vencidos', congelada: 'Congelados', sin_plan: 'Sin plan', favoritos: 'Favoritos' };

  return (
    <Pantalla encabezado={encabezado} barra="socios" refreshControl={refresco}>
      <Aparece>
        <Hoja relleno={12} className="gap-s">
          <Buscador valor={texto} onCambiar={(t) => {
              setTexto(t);
              setMostrar(TANDA);
            }} placeholder="Buscar por nombre, código, teléfono o CI" />
          <Chips<FiltroEstado> etiqueta="Filtrar por estado" deslizable valor={estado} onCambiar={(v) => {
              setEstado(v);
              setMostrar(TANDA);
            }} opciones={FILTROS.map((f) => ({ valor: f, texto: nombres[f], contador: cuenta[f], icono: f === 'favoritos' ? 'star-outline' : undefined }))} />
          <Chips<OrdenSocios>
            etiqueta="Ordenar"
            valor={orden}
            onCambiar={setOrden}
            opciones={[
              { valor: 'nombre', texto: 'Nombre', icono: 'text-outline' },
              { valor: 'vence', texto: 'Vencimiento', icono: 'calendar-outline' },
              { valor: 'ultima', texto: 'Última visita', icono: 'time-outline' },
              { valor: 'recientes', texto: 'Recientes', icono: 'sparkles-outline' },
            ]}
          />
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer los socios. Intenta de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={6} />
      ) : filtrados.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            titulo={conFiltros ? 'Nadie con esos filtros' : 'Todavía no hay socios'}
            mensaje={conFiltros ? 'Prueba con otra búsqueda o quita los filtros.' : 'Da de alta a tu primer socio con su foto y su plan: se le crea su carnet con QR.'}
            imagen={texto ? imagenes.vacios.busqueda : imagenes.vacios.socios}
            accion={!conFiltros && puede('alta_socio') ? 'Nuevo socio' : conFiltros ? 'Quitar filtros' : undefined}
            iconoAccion={conFiltros ? 'close-circle' : 'person-add'}
            onAccion={() => {
              if (!conFiltros) return router.push('/socio-form');
              setTexto('');
              setEstado('todos');
            }}
          />
        </Aparece>
      ) : (
        <>
          <Text className="px-s text-[12.5px] text-gris">
            {filtrados.length} {filtrados.length === 1 ? 'socio' : 'socios'} · mantén presionado para ver opciones
          </Text>
          <View className={esTablet ? 'flex-row flex-wrap gap-l' : ''}>
            {(esTablet ? [visibles.filter((_, i) => i % 2 === 0), visibles.filter((_, i) => i % 2 === 1)] : [visibles]).map((col, c) => (
              <Aparece key={c} indice={1 + c} style={celda ? { width: celda } : undefined}>
                <Hoja relleno={espacios.l}>
                  {col.map((s, i) => (
                    <View key={s.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaSocio socio={s} onPress={() => router.push(`/socio/${s.id}`)} onLargo={() => menu(s)} />
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            ))}
          </View>
          <VerMas restan={filtrados.length - visibles.length} tanda={TANDA} nombre={['socio', 'socios']} onPress={() => setMostrar((m) => m + TANDA)} />
        </>
      )}
    </Pantalla>
  );
}
