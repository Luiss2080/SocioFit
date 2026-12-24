/** Hoja para escribir al socio por WhatsApp con el mensaje sugerido (HU-04). RP-04: no repetir antes de 7 días. */
import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';

import { registrarContacto } from '../../db/asistencias';
import { nombreOrganizacion } from '../../db/organizacion';
import type { SocioResumen } from '../../db/socios';
import { diasEntre } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { enlaceWhatsApp, mensajeRecuperacion, puedeContactar, telefonoWhatsApp } from '../../lib/recuperacion';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Hoja, useDialogos } from '../ui';
import { FotoSocio } from './FotoSocio';

type Props = { socio: SocioResumen; ultimoContacto: string | null; onEnviado: () => void };

export function Escribir({ socio: s, ultimoContacto, onEnviado }: Props) {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { avisar, confirmar, toast } = useDialogos();
  const [texto, setTexto] = useState('');
  const [error, setError] = useState<string | null>(null);
  const hoy = hoyISO();
  const dias = s.ultima ? diasEntre(s.ultima.slice(0, 10), hoy) : s.desde ? diasEntre(s.desde, hoy) : 0;
  const regla = puedeContactar(ultimoContacto, hoy);
  const telefono = telefonoWhatsApp(s.telefono);

  useEffect(() => {
    void nombreOrganizacion(db).then((g) => setTexto(mensajeRecuperacion(s.nombre, g, dias)));
  }, [db, s.nombre, dias]);

  async function enviar() {
    if (!texto.trim()) return setError('Completa este campo');
    if (!telefono) return void avisar({ titulo: 'Sin teléfono válido', mensaje: 'Agrega el número de WhatsApp del socio desde «Editar datos».', icono: 'call-outline' });
    if (!regla.permitido) {
      const igual = await confirmar({ titulo: 'Ya le escribiste hace poco', mensaje: `No se sugiere repetir antes de siete días (faltan ${regla.faltan}). ¿Quieres escribirle igual?`, icono: 'time-outline', textoAceptar: 'Escribir igual' });
      if (!igual) return;
    }
    try {
      await Linking.openURL(enlaceWhatsApp(telefono, texto.trim()));
    } catch {
      return void avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado. El contacto no se anotó.', tipo: 'error' });
    }
    await registrarContacto(db, { socioId: s.id, resultado: 'enviado', canal: 'whatsapp', mensaje: texto.trim() });
    toast({ texto: 'Contacto anotado. Marca el resultado cuando te responda.', icono: 'chatbubbles' });
    onEnviado();
  }

  async function enPersona() {
    await registrarContacto(db, { socioId: s.id, resultado: 'respondio', canal: 'persona', mensaje: null });
    toast({ texto: 'Contacto en persona anotado', icono: 'people' });
    onEnviado();
  }

  return (
    <Hoja relleno={espacios.xl} curva className="gap-l">
      <View className="flex-row items-center gap-m">
        <FotoSocio nombre={s.nombre} foto={s.foto} tamano={56} />
        <View className="flex-1">
          <Text className="font-extra text-[17px] text-tinta">{s.nombre}</Text>
          <Text className="text-[13px] text-gris">{s.ultima ? `${dias} días sin venir` : 'Nunca vino desde que pagó'} · {s.telefono ?? 'sin teléfono'}</Text>
        </View>
      </View>
      {!regla.permitido ? (
        <View className="flex-row gap-s rounded-campo bg-aviso-suave p-m">
          <Ionicons name="time" size={20} color={pal.aviso} />
          <Text className="flex-1 text-[13.5px] leading-[19px] text-aviso dark:text-aviso-claro">No se sugiere repetir antes de siete días. Le escribiste hace {DIAS(ultimoContacto, hoy)}; espera {regla.faltan} {regla.faltan === 1 ? 'día' : 'días'} más.</Text>
        </View>
      ) : null}
      <Campo etiqueta="Mensaje" icono="chatbubble-ellipses" value={texto} onChangeText={(t) => {
        setTexto(t);
        setError(null);
      }} error={error} multiline maxLength={500} ayuda="Puedes cambiarlo antes de enviarlo" />
      <BotonDegradado texto="Abrir WhatsApp y anotar" icono="logo-whatsapp" onPress={() => void enviar()} deshabilitado={!telefono} />
      <BotonDegradado texto="Lo hablé en persona" icono="people-outline" variante="contorno" onPress={() => void enPersona()} />
    </Hoja>
  );
}

const DIAS = (f: string | null, hoy: string) => {
  const d = f ? diasEntre(f.slice(0, 10), hoy) : 0;
  return d === 0 ? 'hoy' : d === 1 ? '1 día' : `${d} días`;
};
