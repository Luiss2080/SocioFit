import { Ionicons } from '@expo/vector-icons';
import { useCameraPermissions } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSesion } from '../src/auth';
import { Manual } from '../src/components/escaner/Manual';
import { Resultado } from '../src/components/escaner/Resultado';
import { useRespuesta } from '../src/components/escaner/useRespuesta';
import { Visor } from '../src/components/escaner/Visor';
import { Text } from '../src/components/Texto';
import { BotonDegradado } from '../src/components/ui';
import { asistenciasDeHoy, procesarLectura, type Lectura } from '../src/db/asistencias';
import { nombreOrganizacion } from '../src/db/organizacion';
import { PRESENTACION_INGRESO } from '../src/lib/ingreso';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';

const enWeb = Platform.OS === 'web';

/** Escáner del carnet a pantalla completa (HU-02): registra la asistencia sin internet y muestra el estado del socio. */
export default function IngresoQR() {
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { continuo } = usePreferencias();
  const responder = useRespuesta();
  const { top, bottom } = useSafeAreaInsets();
  const { ancho, alto } = useDiseno();
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [manual, setManual] = useState(enWeb);
  const [linterna, setLinterna] = useState(false);
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [hoy, setHoy] = useState(0);
  const [gimnasio, setGimnasio] = useState('');
  const [atras, setAtras] = useState<number | null>(null);
  const ocupado = useRef(false);

  useFocusEffect(
    useCallback(() => {
      void asistenciasDeHoy(db).then(setHoy);
      void nombreOrganizacion(db).then(setGimnasio);
    }, [db]),
  );

  const siguiente = useCallback(() => {
    setLectura(null);
    setAtras(null);
    // Pausa corta: el mismo QR sigue frente a la cámara un instante.
    setTimeout(() => (ocupado.current = false), 600);
  }, []);

  // Lectura continua: tras un ingreso válido, vuelve sola a los 2 segundos.
  useEffect(() => {
    if (atras == null) return;
    const t = setTimeout(() => (atras <= 1 ? siguiente() : setAtras(atras - 1)), 1000);
    return () => clearTimeout(t);
  }, [atras, siguiente]);

  async function leer(texto: string, origen: 'qr' | 'manual') {
    if (ocupado.current) return;
    ocupado.current = true;
    try {
      const r = await procesarLectura(db, texto, usuario?.usuario ?? 'recepcion', origen);
      if (r.resultado.estado === 'vacio') {
        ocupado.current = false;
        return;
      }
      responder(PRESENTACION_INGRESO[r.resultado.estado].tono);
      setLectura(r);
      setAtras(continuo && (r.resultado.estado === 'valido' || r.resultado.estado === 'repetido') ? 2 : null);
      setHoy(await asistenciasDeHoy(db));
    } catch (e) {
      console.error(e);
      ocupado.current = false;
    }
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const camaraLista = !enWeb && !manual && permiso?.granted;
  const lado = Math.min(ancho * 0.7, alto * 0.38, 320);
  return (
    <View className="flex-1 bg-noche-fondo">
      {camaraLista ? <Visor activo={!lectura} linterna={linterna} onLeer={(t) => void leer(t, 'qr')} lado={lado} /> : null}

      <View className="z-[2] w-full max-w-contenido flex-row items-center gap-s self-center px-l" style={{ paddingTop: top + 10 }}>
        <Pressable onPress={volver} accessibilityRole="button" accessibilityLabel="Volver" className="h-[46px] w-[46px] items-center justify-center rounded-pildora bg-black/45">
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </Pressable>
        <View className="flex-1">
          <Text className="font-extra text-[16px] text-white" numberOfLines={1}>
            {gimnasio || 'Ingreso con QR'}
          </Text>
          <Text className="text-[12.5px] text-white/80">
            {hoy} {hoy === 1 ? 'asistencia' : 'asistencias'} hoy · valida sin conexión
          </Text>
        </View>
        {!enWeb && !manual ? (
          <Pressable onPress={() => setLinterna((v) => !v)} accessibilityRole="switch" accessibilityState={{ checked: linterna }} accessibilityLabel="Linterna" className="h-[46px] w-[46px] items-center justify-center rounded-pildora bg-black/45">
            <Ionicons name={linterna ? 'flashlight' : 'flashlight-outline'} size={22} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </View>

      <View className="z-[2] flex-1 items-center justify-center px-l">
        {camaraLista ? null : !enWeb && !manual && permiso && !permiso.granted ? (
          <View className="w-full max-w-hoja items-center gap-m rounded-tarjeta bg-superficie p-xl">
            <Image source={imagenes.ilustraciones.sinCamara} style={{ width: 150, height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text className="text-center font-extra text-[18px] text-tinta">Permite la cámara para leer los carnets</Text>
            <Text className="text-center text-[14px] text-gris">Si no quieres darla, escribe el código del carnet: se valida igual, sin conexión.</Text>
            <BotonDegradado texto="Permitir cámara" icono="camera-outline" onPress={() => void pedirPermiso()} className="w-full" />
            <BotonDegradado texto="Escribir código" icono="keypad-outline" variante="contorno" onPress={() => setManual(true)} className="w-full" />
          </View>
        ) : manual ? (
          <Manual onLeer={(t) => void leer(t, 'manual')} onCamara={enWeb ? undefined : () => setManual(false)} />
        ) : null}
      </View>

      <View className="z-[2] w-full max-w-hoja flex-row justify-center gap-s self-center px-l" style={{ paddingBottom: bottom + 14 }}>
        {!enWeb && camaraLista ? (
          <Pressable onPress={() => setManual(true)} accessibilityRole="button" accessibilityLabel="Escribir código" className="min-h-[52px] flex-row items-center gap-s rounded-pildora bg-black/55 px-l">
            <Ionicons name="keypad-outline" size={20} color="#FFFFFF" />
            <Text className="font-extra text-[14.5px] text-white">Escribir código</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={() => router.push('/historial')} accessibilityRole="button" accessibilityLabel="Ver asistencias de hoy" className="min-h-[52px] flex-row items-center gap-s rounded-pildora bg-black/55 px-l">
          <Ionicons name="time-outline" size={20} color="#FFFFFF" />
          <Text className="font-extra text-[14.5px] text-white">Asistencias</Text>
        </Pressable>
      </View>

      {lectura ? (
        <Resultado
          lectura={lectura}
          cuentaAtras={atras}
          onSiguiente={siguiente}
          onVerSocio={lectura.socio ? () => router.push(`/socio/${lectura.socio!.id}`) : undefined}
          onRenovar={lectura.socio && puede('cobrar') ? () => router.push(`/renovar/${lectura.socio!.id}`) : undefined}
        />
      ) : null}
    </View>
  );
}
