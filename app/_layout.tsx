import '../global.css';
import '../src/ui/interop';

import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { SesionProvider, useSesion } from '../src/auth';
import { DialogosProvider } from '../src/components/ui';
import { archivoOrganizacion, DB_CUENTAS } from '../src/db';
import { prepararCuentas, prepararOrganizacion } from '../src/db/preparar';
import { colores } from '../src/theme';
import { PreferenciasProvider } from '../src/ui/preferencias';
import { usePaleta } from '../src/ui/paleta';

function Cargando() {
  return (
    <View className="flex-1 items-center justify-center bg-fondo">
      <ActivityIndicator size="large" color={colores.primario} />
    </View>
  );
}

/**
 * Navegación con rutas protegidas: sin sesión solo se ve el acceso. El socio ve su carnet, asistencias y pagos;
 * recepción escanea, da de alta y cobra; el dueño además administra planes, informes, equipo y respaldo.
 */
function Raiz() {
  const { cargando, usuario, puede, organizacionNueva } = useSesion();
  const pal = usePaleta();
  const organizacion = usuario?.organizacion ?? null;
  // onInit estable: si cambiara en cada render, SQLiteProvider cerraría y reabriría la base y
  // volvería a montar la navegación (al guardar el perfil o una preferencia volvías al Inicio).
  const alAbrir = useCallback((db: SQLiteDatabase) => prepararOrganizacion(db, organizacion ?? '', organizacionNueva), [organizacion, organizacionNueva]);
  if (cargando) return <Cargando />;
  const equipo = !!usuario && usuario.rol !== 'socio';

  const pila = (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: pal.fondo } }}>
      <Stack.Protected guard={!!usuario}>
        <Stack.Screen name="index" />
        <Stack.Screen name="carnet" />
        <Stack.Screen name="historial" />
        <Stack.Screen name="pagos" />
        <Stack.Screen name="avisos" />
        <Stack.Screen name="ajustes" />
        <Stack.Screen name="preferencias" />
        <Stack.Screen name="ayuda" />
        <Stack.Screen name="reclamos" />
        <Stack.Screen name="acerca" />
        <Stack.Protected guard={equipo}>
          <Stack.Screen name="socios" />
          <Stack.Screen name="socio/[id]" />
          <Stack.Screen name="ingreso-qr" options={{ animation: 'fade' }} />
          <Stack.Screen name="membresias-y-vencimientos" />
          <Stack.Screen name="alerta-inactividad" />
          <Stack.Screen name="mensaje-recuperacion" />
          <Stack.Screen name="planes" />
        </Stack.Protected>
        <Stack.Protected guard={puede('alta_socio')}>
          <Stack.Screen name="socio-form" />
        </Stack.Protected>
        <Stack.Protected guard={puede('cobrar')}>
          <Stack.Screen name="renovar/[id]" />
          <Stack.Screen name="congelar/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={puede('configurar')}>
          <Stack.Screen name="plan-form" />
          <Stack.Screen name="indicador-renovacion" />
          <Stack.Screen name="informes" />
          <Stack.Screen name="usuarios" />
          <Stack.Screen name="respaldo" />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
        <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
      </Stack.Protected>
    </Stack>
  );

  if (!usuario) return pila;
  const archivo = archivoOrganizacion(usuario.organizacion);
  // Cada gimnasio tiene su base: al cambiar de cuenta se abre la que corresponde.
  return (
    <SQLiteProvider key={archivo} databaseName={archivo} onInit={alAbrir}>
      {pila}
    </SQLiteProvider>
  );
}

export default function RootLayout() {
  const [fuentesListas, errorFuentes] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  // Si las fuentes fallan, se sigue con la del sistema en vez de bloquear la app.
  if (!fuentesListas && !errorFuentes) return null;

  return (
    <SQLiteProvider databaseName={DB_CUENTAS} onInit={prepararCuentas}>
      <PreferenciasProvider>
        <DialogosProvider>
          <SesionProvider>
            <StatusBar style="light" />
            <Raiz />
          </SesionProvider>
        </DialogosProvider>
      </PreferenciasProvider>
    </SQLiteProvider>
  );
}
