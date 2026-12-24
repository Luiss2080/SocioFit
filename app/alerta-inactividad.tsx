import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FotoSocio } from '../src/components/socios/FotoSocio';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, HojaApp, Insignia, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarAjuste } from '../src/db/ajustes';
import { listarInactivos } from '../src/db/asistencias';
import { validarDiasInactividad } from '../src/lib/recuperacion';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Datos = Awaited<ReturnType<typeof listarInactivos>>;

/** Inactivos ordenados por días (HU-03). RP-03: un plan vencido o congelado no alerta. */
export default function Inactivos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [hoja, setHoja] = useState(false);
  const [plazo, setPlazo] = useState('');
  const [errorPlazo, setErrorPlazo] = useState<string | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      setDatos(await listarInactivos(db));
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function guardarPlazo() {
    const e = validarDiasInactividad(plazo);
    setErrorPlazo(e);
    if (e) return;
    await guardarAjuste(db, 'dias_inactividad', String(Number(plazo)));
    setHoja(false);
    await cargar();
    toast({ texto: `Alerta a los ${Number(plazo)} días sin venir`, icono: 'walk' });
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
  const encabezado = <EncabezadoApp titulo="Inactivos" subtitulo={datos ? `Sin venir hace ${datos.plazo} días o más` : 'Reacciona antes de la baja'} onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

  return (
    <Pantalla encabezado={encabezado} refreshControl={refresco}>
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-m">
          <View className="flex-row items-center gap-m">
            <View className="h-[46px] w-[46px] items-center justify-center rounded-icono bg-alerta-suave">
              <Ionicons name="walk" size={24} color={pal.alerta} />
            </View>
            <View className="flex-1">
              <Text className="font-extra text-[15.5px] text-tinta">Plazo de inactividad: {datos?.plazo ?? '…'} días</Text>
              <Text className="text-[13px] text-gris">Un plan vencido o congelado no alerta: esos están en Vencimientos.</Text>
            </View>
          </View>
          <BotonDegradado texto="Cambiar el plazo" icono="options-outline" variante="contorno" onPress={() => {
              setPlazo(String(datos?.plazo ?? 10));
              setErrorPlazo(null);
              setHoja(true);
            }} />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos ? (
        <Cargando filas={5} />
      ) : datos.inactivos.length === 0 ? (
        <Aparece indice={1}>
          <Aviso titulo="Todos están viniendo" mensaje={`Ningún socio con plan vigente pasó ${datos.plazo} días sin venir.`} imagen={imagenes.vacios.inactivos} />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo={`${datos.inactivos.length} ${datos.inactivos.length === 1 ? 'socio dejó' : 'socios dejaron'} de venir`} subtitulo="De más días a menos" />
            <View className={esTablet ? 'flex-row flex-wrap' : ''}>
              {datos.inactivos.map((s, i) => (
                <View key={s.id} className={esTablet ? 'w-1/2 pr-m' : ''}>
                  {i > 0 && !esTablet ? <Separador /> : null}
                  <View className="min-h-[68px] flex-row items-center gap-m py-s">
                    <Pulsa onPress={() => router.push(`/socio/${s.id}`)} accessibilityLabel={`${s.nombre}, ${s.dias} días sin venir`} className="flex-1 flex-row items-center gap-m">
                      <FotoSocio nombre={s.nombre} foto={s.foto} tamano={46} />
                      <View className="flex-1 gap-[2px]">
                        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
                          {s.nombre}
                        </Text>
                        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                          {s.nunca ? 'Nunca vino desde que pagó' : `${s.dias} días sin venir`} · {s.plan}
                        </Text>
                        {s.contactadoHace != null ? <Insignia texto={s.contactadoHace === 0 ? 'Contactado hoy' : `Contactado hace ${s.contactadoHace} d`} tono={s.puedeContactar ? 'neutro' : 'marca'} icono="chatbubble" /> : null}
                      </View>
                    </Pulsa>
                    <Pulsa onPress={() => router.push(`/mensaje-recuperacion?socio=${s.id}`)} accessibilityLabel={`Escribir a ${s.nombre}`} className={`min-h-[44px] flex-row items-center gap-xs rounded-pildora px-m ${s.puedeContactar ? 'bg-marca' : 'bg-marca-suave'}`}>
                      <Ionicons name="logo-whatsapp" size={17} color={s.puedeContactar ? '#FFFFFF' : pal.acento} />
                      <Text className={`font-extra text-[13px] ${s.puedeContactar ? 'text-white' : 'text-acento'}`}>Escribir</Text>
                    </Pulsa>
                  </View>
                </View>
              ))}
            </View>
          </Hoja>
        </Aparece>
      )}
      <HojaApp visible={hoja} titulo="Plazo de inactividad" subtitulo="Días sin venir para que un socio aparezca aquí" onCerrar={() => setHoja(false)}>
        <View className="gap-l pt-m">
          <Campo etiqueta="Días sin venir" icono="walk" sufijo="días" value={plazo} onChangeText={(t) => {
              setPlazo(t.replace(/\D/g, ''));
              setErrorPlazo(null);
            }} error={errorPlazo} keyboardType="number-pad" maxLength={2} ayuda="De 3 a 90 días. Lo usual es entre 7 y 14." />
          <BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={() => void guardarPlazo()} />
        </View>
      </HojaApp>
    </Pantalla>
  );
}
