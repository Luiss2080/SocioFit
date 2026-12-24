import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { useAvisos } from '../src/components/useAvisos';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, FilaDeslizable, Hoja, Pantalla, Pulsa, Separador, useDialogos } from '../src/components/ui';
import { marcarAvisoNoLeido, marcarAvisosLeidos } from '../src/db/organizacion';
import type { AvisoApp } from '../src/lib/avisos';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta, type Paleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todos' | 'sin_leer' | AvisoApp['tono'];
type Con = AvisoApp & { leido: boolean };

const COLOR = (pal: Paleta): Record<AvisoApp['tono'], { color: string; fondo: string }> => ({
  alerta: { color: pal.alerta, fondo: 'bg-alerta-suave' },
  aviso: { color: pal.aviso, fondo: 'bg-aviso-suave' },
  marca: { color: pal.acento, fondo: 'bg-marca-suave' },
  peligro: { color: pal.peligro, fondo: 'bg-peligro-suave' },
  exito: { color: pal.exito, fondo: 'bg-exito-suave' },
});

/** Notificaciones: vencimientos, vencidos, inactivos, congeladas, renovación y reclamos. */
export default function Avisos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { avisos, cargar, sinLeer } = useAvisos();
  const { opciones, toast } = useDialogos();
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [refrescando, setRefrescando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const visibles = useMemo(() => (avisos ?? []).filter((a) => (filtro === 'todos' ? true : filtro === 'sin_leer' ? !a.leido : a.tono === filtro)), [avisos, filtro]);
  const cuenta = (t: AvisoApp['tono']) => (avisos ?? []).filter((a) => a.tono === t).length;

  async function marcar(a: Con, leido: boolean) {
    if (leido) await marcarAvisosLeidos(db, [a.clave]);
    else await marcarAvisoNoLeido(db, a.clave);
    await cargar();
  }

  async function marcarTodas() {
    const claves = (avisos ?? []).filter((a) => !a.leido).map((a) => a.clave);
    if (!claves.length) return;
    await marcarAvisosLeidos(db, claves);
    await cargar();
    toast({
      texto: claves.length === 1 ? '1 aviso marcado como leído' : `${claves.length} avisos marcados como leídos`,
      icono: 'checkmark-done',
      accion: { texto: 'Deshacer', onPress: () => void Promise.all(claves.map((c) => marcarAvisoNoLeido(db, c))).then(() => cargar()) },
    });
  }

  async function abrir(a: Con) {
    if (!a.leido) await marcarAvisosLeidos(db, [a.clave]);
    router.push(a.ruta as Href);
  }

  function menu(a: Con) {
    opciones(a.titulo, [
      { icono: 'open-outline', texto: 'Abrir', onPress: () => void abrir(a) },
      a.leido ? { icono: 'mail-unread', texto: 'Marcar como no leído', onPress: () => void marcar(a, false) } : { icono: 'checkmark-done', texto: 'Marcar como leído', onPress: () => void marcar(a, true) },
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Notificaciones"
      subtitulo={avisos ? (sinLeer ? `${sinLeer} sin leer de ${avisos.length}` : 'Todo leído') : 'Lo que necesita tu atención'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={
        <>
          <BotonRedondo icono="checkmark-done" etiqueta="Marcar todas como leídas" onPress={() => void marcarTodas()} />
          <BotonRedondo icono="options-outline" etiqueta="Preferencias de avisos" onPress={() => router.push('/preferencias')} />
        </>
      }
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

  return (
    <Pantalla encabezado={encabezado} refreshControl={refresco}>
      <Aparece>
        <Hoja relleno={12}>
          <Chips<Filtro>
            etiqueta="Filtrar notificaciones"
            deslizable
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todas', contador: avisos?.length },
              { valor: 'sin_leer', texto: 'Sin leer', icono: 'mail-unread-outline', contador: sinLeer },
              { valor: 'alerta', texto: 'Alertas', icono: 'warning-outline', contador: cuenta('alerta') },
              { valor: 'aviso', texto: 'Pendientes', icono: 'cloud-upload-outline', contador: cuenta('aviso') },
              { valor: 'marca', texto: 'Gimnasio', icono: 'barbell-outline', contador: cuenta('marca') },
            ]}
          />
        </Hoja>
      </Aparece>

      {!avisos ? (
        <Cargando filas={5} />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            titulo={filtro === 'sin_leer' ? 'Leíste todas las notificaciones' : 'Sin notificaciones por ahora'}
            mensaje="Aquí aparecen las membresías por vencer, los socios inactivos, las congeladas largas, la renovación del mes y las respuestas a tus reclamos."
            imagen={imagenes.vacios.avisos}
            accion="Preferencias de avisos"
            iconoAccion="options"
            onAccion={() => router.push('/preferencias')}
          />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={0} className="overflow-hidden">
            {visibles.map((a, i) => (
              <View key={a.clave}>
                {i > 0 ? <Separador /> : null}
                <Aparece indice={i}>
                  <FilaDeslizable acciones={[{ texto: a.leido ? 'No leído' : 'Leído', icono: a.leido ? 'mail-unread' : 'checkmark-done', color: pal.acento, onPress: () => void marcar(a, !a.leido) }]}>
                    <FilaAviso aviso={a} onPress={() => void abrir(a)} onMenu={() => menu(a)} />
                  </FilaDeslizable>
                </Aparece>
              </View>
            ))}
          </Hoja>
          <Text className="mt-s text-center text-[12.5px] text-gris">Desliza una notificación a la izquierda o mantenla presionada para ver más opciones.</Text>
        </Aparece>
      )}
      <View style={{ height: espacios.s }} />
    </Pantalla>
  );
}

function FilaAviso({ aviso, onPress, onMenu }: { aviso: Con; onPress: () => void; onMenu: () => void }) {
  const pal = usePaleta();
  const c = COLOR(pal)[aviso.tono];
  return (
    <View className="flex-row items-center bg-superficie pr-s">
      <Pulsa onPress={onPress} onLongPress={onMenu} accessibilityLabel={`${aviso.leido ? '' : 'Sin leer. '}${aviso.titulo}. ${aviso.texto}`} className="flex-1 flex-row items-center gap-m py-m pl-l">
        <View className={`h-11 w-11 items-center justify-center rounded-icono ${c.fondo}`}>
          <Ionicons name={aviso.icono} size={22} color={c.color} />
        </View>
        <View className="flex-1">
          <Text className={`text-[15px] text-tinta ${aviso.leido ? 'font-media' : 'font-extra'}`} numberOfLines={2}>
            {aviso.titulo}
          </Text>
          <Text className="mt-px text-[13px] text-gris" numberOfLines={2}>
            {aviso.texto}
          </Text>
        </View>
        {aviso.leido ? null : <View className="h-[10px] w-[10px] rounded-pildora bg-marca" accessibilityElementsHidden />}
      </Pulsa>
      <Pulsa onPress={onMenu} accessibilityLabel={`Opciones de ${aviso.titulo}`} hitSlop={8} className="ml-xs h-11 w-11 items-center justify-center rounded-pildora">
        <Ionicons name="ellipsis-vertical" size={18} color={pal.gris} />
      </Pulsa>
    </View>
  );
}
