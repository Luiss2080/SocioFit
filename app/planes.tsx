import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { TarjetaPlan } from '../src/components/socios/TarjetaPlan';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { borrarOArchivarPlan, listarPlanes, reactivarPlan, type Plan } from '../src/db/membresias';
import { bs } from '../src/lib/informes';
import { precioPorDia } from '../src/lib/membresias';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Catálogo de planes (mensual, trimestral, por clases, anual) con precio, duración y socios activos. */
export default function Planes() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const { esTablet, anchoUtil } = useDiseno();
  const [lista, setLista] = useState<Plan[] | null>(null);
  const dueno = puede('planes');

  const cargar = useCallback(async () => setLista(await listarPlanes(db)), [db]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function quitar(p: Plan) {
    const ok = await confirmar({ titulo: `¿Quitar «${p.nombre}»?`, mensaje: 'Si ya tiene membresías se archiva (deja de ofrecerse pero se conserva el historial); si no, se borra.', icono: 'trash-outline', textoAceptar: 'Quitar', peligro: true });
    if (!ok) return;
    const r = await borrarOArchivarPlan(db, p.id);
    await cargar();
    toast({ texto: r === 'archivado' ? 'Plan archivado' : 'Plan borrado', icono: 'archive', accion: r === 'archivado' ? { texto: 'Deshacer', onPress: async () => { await reactivarPlan(db, p.id); await cargar(); } } : undefined });
  }

  function menu(p: Plan) {
    if (!dueno) return;
    opciones(p.nombre, [
      { icono: 'create', texto: 'Editar plan', onPress: () => router.push(`/plan-form?id=${p.id}`) },
      ...(p.activo ? [] : [{ icono: 'refresh' as const, texto: 'Volver a ofrecerlo', onPress: async () => { await reactivarPlan(db, p.id); await cargar(); } }]),
      ...(p.activo ? [{ icono: 'trash' as const, texto: 'Quitar plan', peligro: true, onPress: () => void quitar(p) }] : []),
    ], `${bs(p.precio)} · ${p.dias} días · ${bs(precioPorDia(p.precio, p.dias))} por día`);
  }

  const activos = (lista ?? []).filter((p) => p.activo);
  const archivados = (lista ?? []).filter((p) => !p.activo);
  const celda = esTablet ? anchoCelda(anchoUtil - 32, 2, 12) : undefined;
  const grilla = (l: Plan[]) => (
    <View className={esTablet ? 'flex-row flex-wrap gap-m' : 'gap-s'}>
      {l.map((p) => (
        <View key={p.id} style={celda ? { width: celda } : undefined} className="gap-xs">
          <TarjetaPlan plan={p} onPress={() => menu(p)} onLargo={() => menu(p)} />
          <Text className="px-s text-[12px] text-gris">
            {p.socios} {p.socios === 1 ? 'socio activo' : 'socios activos'}
            {p.descripcion ? ` · ${p.descripcion}` : ''}
          </Text>
        </View>
      ))}
    </View>
  );

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Planes" subtitulo="Precios y duración" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} acciones={dueno ? <BotonRedondo icono="add" etiqueta="Nuevo plan" onPress={() => router.push('/plan-form')} /> : undefined} />}
    >
      {!lista ? (
        <Cargando filas={4} />
      ) : lista.length === 0 ? (
        <Aviso titulo="Todavía no hay planes" mensaje="Crea tus planes mensual, trimestral o por clases con su precio." imagen={imagenes.ilustraciones.pago} accion={dueno ? 'Crear plan' : undefined} iconoAccion="add-circle" onAccion={() => router.push('/plan-form')} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} className="gap-m">
              <TituloSeccion titulo="Se ofrecen" subtitulo={dueno ? 'Toca un plan para editarlo o quitarlo' : 'Lo que puedes cobrar en la recepción'} />
              {grilla(activos)}
            </Hoja>
          </Aparece>
          {archivados.length ? (
            <Aparece indice={1}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Archivados" subtitulo="Ya no se venden; se conservan por el historial" />
                {grilla(archivados)}
              </Hoja>
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
