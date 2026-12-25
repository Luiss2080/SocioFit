/** Inicio de la cuenta de socio: su carnet, su membresía y sus últimas asistencias. */
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { listarAsistencias, type Asistencia } from '../../db/asistencias';
import type { SocioResumen } from '../../db/socios';
import { diasEntre, fechaCorta, sumarDias } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { espacios } from '../../ui/tokens';
import { imagenes } from '../../ui/imagenes';
import { FilaAsistencia } from '../socios/FilaAsistencia';
import { TarjetaCarnet } from '../socios/TarjetaCarnet';
import { Text } from '../Texto';
import { Aparece, Aviso, BotonDegradado, ContadorMonto, Hoja, Separador, TituloSeccion } from '../ui';

export function InicioSocio({ socio, qr, gimnasio }: { socio: SocioResumen | null; qr: string; gimnasio: string }) {
  const db = useSQLiteContext();
  const [ultimas, setUltimas] = useState<Asistencia[]>([]);
  const [mes, setMes] = useState(0);
  // Fecha de inicio de una renovación ya pagada que empieza después del plan actual.
  const [siguiente, setSiguiente] = useState<string | null>(null);
  const id = socio?.id;

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      void listarAsistencias(db, { socioId: id, desde: sumarDias(hoyISO(), -29) }).then((l) => {
        setMes(l.length);
        setUltimas(l.slice(0, 4));
      });
      void db
        .getFirstAsync<{ desde: string }>("SELECT desde FROM membresias WHERE socio_id = ? AND estado != 'anulada' AND desde > ? ORDER BY desde LIMIT 1", id, hoyISO())
        .then((f) => setSiguiente(f?.desde ?? null));
    }, [db, id]),
  );

  if (!socio) {
    return <Aviso titulo="Tu cuenta no está enlazada a un carnet" mensaje="Pídele a la recepción del gimnasio que enlace tu cuenta con tu código de socio." imagen={imagenes.ilustraciones.carnet} />;
  }
  const dias = socio.hasta ? diasEntre(hoyISO(), socio.hasta) : null;
  return (
    <>
      <Aparece>
        <TarjetaCarnet socio={socio} gimnasio={gimnasio} qr={qr} tamanoQR={170} />
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-m">
          <View className="flex-row gap-s">
            <View className="flex-1 items-center rounded-boton bg-fondo py-m">
              <ContadorMonto valor={mes} formato={(n) => String(Math.round(n))} className="font-extra text-[24px] text-acento" />
              <Text className="text-[12px] text-gris">asistencias en 30 días</Text>
            </View>
            <View className="flex-1 items-center rounded-boton bg-fondo py-m">
              <ContadorMonto valor={Math.max(0, dias ?? 0)} formato={(n) => String(Math.round(n))} className="font-extra text-[24px] text-tinta" />
              <Text className="text-[12px] text-gris">{dias != null && dias < 0 ? 'días desde que venció' : 'días de membresía'}</Text>
            </View>
          </View>
          {dias != null && dias >= 0 && siguiente ? (
            <Text className="rounded-campo bg-exito-suave p-m text-[13.5px] font-negrita text-exito dark:text-exito-claro">
              Ya renovaste: tu plan nuevo empieza el {fechaCorta(siguiente)}.
            </Text>
          ) : dias != null && dias <= 7 ? (
            <Text className="rounded-campo bg-aviso-suave p-m text-[13.5px] font-negrita text-aviso dark:text-aviso-claro">
              {dias < 0 ? 'Tu membresía venció. Renuévala en la recepción para seguir entrenando.' : 'Tu membresía vence pronto. Si renuevas antes, no pierdes días: el plan nuevo empieza cuando termine el actual.'}
            </Text>
          ) : null}
          <BotonDegradado texto="Ver carnet a pantalla completa" icono="expand-outline" onPress={() => router.push('/carnet')} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Tus últimas visitas" accion="Ver todas" onAccion={() => router.push('/historial')} />
          {ultimas.length === 0 ? (
            <Text className="py-m text-[13.5px] text-gris">Todavía no registraste asistencias. Muestra tu carnet en la recepción.</Text>
          ) : (
            ultimas.map((a, i) => (
              <View key={a.id}>
                {i > 0 ? <Separador /> : null}
                <FilaAsistencia a={a} sinNombre />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>
    </>
  );
}
