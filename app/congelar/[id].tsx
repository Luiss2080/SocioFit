import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { congelar, membresiasDeSocio, type Membresia } from '../../src/db/membresias';
import { fechaCorta, sumarDias } from '../../src/lib/fechas';
import { hoyISO } from '../../src/lib/format';
import { MAX_CONGELAR } from '../../src/lib/membresias';
import { imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { espacios } from '../../src/ui/tokens';

const MOTIVOS = ['Viaje', 'Lesión', 'Enfermedad', 'Trabajo', 'Otro'];

/** Congelar una membresía: no deja entrar ni alerta como inactivo (RP-03) y al descongelar se corre el vencimiento. */
export default function Congelar() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { id, socio } = useLocalSearchParams<{ id: string; socio: string }>();
  const { toast } = useDialogos();
  const [m, setM] = useState<Membresia | null | undefined>(undefined);
  const [dias, setDias] = useState('15');
  const [motivo, setMotivo] = useState('Viaje');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void membresiasDeSocio(db, Number(socio)).then((l) => setM(l.find((x) => x.id === Number(id)) ?? null));
  }, [db, id, socio]);

  const hoy = hoyISO();
  const n = Number(dias);
  const volver = () => (router.canGoBack() ? router.back() : router.replace(`/socio/${socio}`));

  async function guardar() {
    if (!m) return;
    setGuardando(true);
    const e = await congelar(db, m, n, `${motivo} · ${n} días`);
    setGuardando(false);
    if (e) return setError(e);
    toast({ texto: `Membresía congelada por ${n} días`, icono: 'snow' });
    volver();
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo="Congelar membresía" subtitulo="Pausa sin perder días" onAtras={volver} />} pie={m ? <BotonDegradado texto="Congelar" icono="snow-outline" onPress={() => void guardar()} cargando={guardando} /> : undefined}>
        {m === undefined ? (
          <Cargando filas={2} />
        ) : !m ? (
          <Aviso titulo="No se encontró la membresía" imagen={imagenes.vacios.busqueda} accion="Volver" iconoAccion="arrow-back" onAccion={volver} />
        ) : (
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-l">
              <Image source={imagenes.ilustraciones.congelar} style={{ width: '100%', height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
              <View>
                <FilaDato etiqueta="Plan" valor={m.plan} />
                <FilaDato etiqueta="Ahora vence el" valor={fechaCorta(m.hasta)} />
                <FilaDato etiqueta="Si vuelve en ese plazo, vencerá" valor={Number.isInteger(n) && n > 0 ? fechaCorta(sumarDias(m.hasta, n)) : '—'} destacado separador={false} />
              </View>
              <Campo
                etiqueta="¿Cuántos días?"
                icono="calendar"
                sufijo="días"
                value={dias}
                onChangeText={(t) => {
                  setDias(t.replace(/\D/g, ''));
                  setError(null);
                }}
                error={error}
                keyboardType="number-pad"
                maxLength={2}
                ayuda={`Hasta ${MAX_CONGELAR} días. Se descuentan solo los días que de verdad estuvo congelada.`}
              />
              <Chips<string> etiqueta="Motivo" valor={motivo} onCambiar={setMotivo} opciones={MOTIVOS.map((x) => ({ valor: x, texto: x }))} />
              <View className="flex-row gap-s rounded-campo bg-marca-suave p-m">
                <Ionicons name="information-circle" size={20} color={pal.acento} />
                <Text className="flex-1 text-[13.5px] leading-[19px] text-acento">Mientras está congelada no puede entrar y no aparece como inactivo. Al descongelarla desde su ficha, el vencimiento se corre los días congelados (desde {fechaCorta(hoy)}).</Text>
              </View>
            </Hoja>
          </Aparece>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
