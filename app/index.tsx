import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AccesosInicio, PanelGimnasio } from '../src/components/inicio/Piezas';
import { InicioSocio } from '../src/components/inicio/InicioSocio';
import { FilaAsistencia } from '../src/components/socios/FilaAsistencia';
import { FilaSocio } from '../src/components/socios/FilaSocio';
import { Text } from '../src/components/Texto';
import { useAvisos } from '../src/components/useAvisos';
import { useCarnet } from '../src/components/useMiSocio';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion } from '../src/components/ui';
import { listarAsistencias, listarInactivos, type Asistencia } from '../src/db/asistencias';
import { resumenGimnasio } from '../src/db/informes';
import { nombreOrganizacion } from '../src/db/organizacion';
import { listarSocios, type SocioResumen } from '../src/db/socios';
import { saludo } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Datos = { gimnasio: string; resumen: Awaited<ReturnType<typeof resumenGimnasio>>; inactivos: number; vencen: SocioResumen[]; hoy: Asistencia[] };

/** Inicio: panel del gimnasio con cifras en vivo, accesos, quién vence esta semana y quién vino hoy. El socio ve su carnet. */
export default function Inicio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede, nombreRol } = useSesion();
  const { esTablet } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const esSocio = usuario?.rol === 'socio';
  const carnet = useCarnet();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const dueno = puede('configurar');

  const cargar = useCallback(async () => {
    if (esSocio) return;
    setError(false);
    try {
      const hoy = hoyISO();
      const [gimnasio, resumen, inactivos, socios, asistencias] = await Promise.all([nombreOrganizacion(db), resumenGimnasio(db, hoy), listarInactivos(db, hoy), listarSocios(db, hoy), listarAsistencias(db, { desde: `${hoy}T00:00`, limite: 5 }), cargarAvisos()]);
      const vencen = socios.filter((s) => s.estado === 'por_vencer').sort((a, b) => (a.hasta ?? '').localeCompare(b.hasta ?? '')).slice(0, 4);
      setDatos({ gimnasio, resumen, inactivos: inactivos.inactivos.length, vencen, hoy: asistencias });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, esSocio, cargarAvisos]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${nombreRol}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          {!esSocio ? <BotonRedondo icono="notifications-outline" etiqueta="Notificaciones" contador={sinLeer} onPress={() => router.push('/avisos')} /> : null}
          <BotonRedondo icono="help-circle-outline" etiqueta="Ayuda" onPress={() => router.push('/ayuda')} />
        </>
      }
    />
  );

  const refresco = (
    <RefreshControl
      refreshing={refrescando}
      onRefresh={async () => {
        setRefrescando(true);
        await (esSocio ? carnet.cargar() : cargar());
        setRefrescando(false);
      }}
      tintColor={pal.acento}
    />
  );

  if (esSocio) {
    return (
      <Pantalla encabezado={encabezado} solape={36} barra="inicio" refreshControl={refresco}>
        {carnet.error ? <Aviso titulo="No se pudo cargar" mensaje="No se pudo leer tu carnet. Intenta de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={() => void carnet.cargar()} /> : !carnet.datos ? <Cargando filas={3} /> : <InicioSocio socio={carnet.datos.socio} qr={carnet.datos.qr} gimnasio={carnet.datos.gimnasio} />}
      </Pantalla>
    );
  }

  return (
    <Pantalla encabezado={encabezado} solape={36} barra="inicio" refreshControl={refresco}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer los socios. Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : datos.resumen.total === 0 ? (
        <Aparece>
          <Aviso
            titulo={`${datos.gimnasio} todavía no tiene socios`}
            mensaje={dueno ? 'Revisa tus planes y precios, y da de alta a tu primer socio con su foto: se le crea su carnet con QR.' : 'Da de alta al primer socio con su foto y su plan.'}
            imagen={imagenes.vacios.socios}
            accion="Nuevo socio"
            iconoAccion="person-add"
            onAccion={() => router.push('/socio-form')}
          />
        </Aparece>
      ) : (
        <>
          <Aparece>
            <PanelGimnasio gimnasio={datos.gimnasio} resumen={datos.resumen} inactivos={datos.inactivos} dueno={dueno} />
          </Aparece>
          <Aparece indice={1}>
            <AccesosInicio dueno={dueno} esTablet={esTablet} />
          </Aparece>
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={2} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.l}>
                <TituloSeccion titulo="Vencen esta semana" subtitulo="Cobra la renovación a tiempo" accion="Ver todo" onAccion={() => router.push('/membresias-y-vencimientos?filtro=por_vencer')} />
                {datos.vencen.length === 0 ? (
                  <Text className="py-m text-[13.5px] text-gris">Nadie vence en los próximos 7 días.</Text>
                ) : (
                  datos.vencen.map((s, i) => (
                    <View key={s.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaSocio socio={s} onPress={() => router.push(`/socio/${s.id}`)} />
                    </View>
                  ))
                )}
              </Hoja>
            </Aparece>
            <Aparece indice={3} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.l}>
                <TituloSeccion titulo="Vinieron hoy" subtitulo="Últimos ingresos en la recepción" accion="Historial" onAccion={() => router.push('/historial')} />
                {datos.hoy.length === 0 ? (
                  <Text className="py-m text-[13.5px] text-gris">Todavía no se registró ninguna asistencia hoy.</Text>
                ) : (
                  datos.hoy.map((a, i) => (
                    <View key={a.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaAsistencia a={a} onPress={() => router.push(`/socio/${a.socio_id}`)} />
                    </View>
                  ))
                )}
              </Hoja>
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}
