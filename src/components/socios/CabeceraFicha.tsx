/** Hoja principal de la ficha del socio (foto, estado y acciones) y sus datos personales. */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Linking, View } from 'react-native';

import { useSesion } from '../../auth';
import type { SocioResumen } from '../../db/socios';
import { diasEntre, fechaCorta, hace } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { telefonoWhatsApp } from '../../lib/recuperacion';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado, FilaDato, Hoja, Pulsa, TituloSeccion, useDialogos } from '../ui';
import { EstadoSocio } from './EstadoSocio';
import { textoVence } from './FilaSocio';
import { FotoSocio } from './FotoSocio';

function Accion({ icono, texto, onPress }: { icono: keyof typeof Ionicons.glyphMap; texto: string; onPress: () => void }) {
  const pal = usePaleta();
  return (
    <Pulsa onPress={onPress} accessibilityLabel={texto} className="min-h-[64px] min-w-[72px] flex-1 items-center justify-center gap-xs rounded-boton bg-marca-suave px-xs py-s">
      <Ionicons name={icono} size={22} color={pal.acento} />
      <Text className="text-center font-extra text-[12.5px] text-acento" numberOfLines={1}>
        {texto}
      </Text>
    </Pulsa>
  );
}

export function CabeceraFicha({ socio: s, asistenciasMes }: { socio: SocioResumen; asistenciasMes: number }) {
  const { puede } = useSesion();
  const { avisar } = useDialogos();
  const hoy = hoyISO();
  const wa = telefonoWhatsApp(s.telefono);
  const restantes = s.clases_total != null ? Math.max(0, s.clases_total - s.clases_usadas) : null;

  async function llamar() {
    if (!s.telefono) return void avisar({ titulo: 'Sin teléfono', mensaje: 'Agrega el teléfono del socio desde «Editar datos».', icono: 'call-outline' });
    await Linking.openURL(`tel:${s.telefono}`).catch(() => avisar({ titulo: 'No se pudo abrir el teléfono', tipo: 'error' }));
  }

  return (
    <Hoja relleno={espacios.xl} curva className="gap-l">
      <View className="flex-row items-center gap-l">
        <FotoSocio nombre={s.nombre} foto={s.foto} tamano={84} />
        <View className="flex-1 gap-xs">
          <EstadoSocio estado={s.estado} />
          <Text className="font-extra text-[18px] text-tinta" numberOfLines={1}>
            {s.plan ?? 'Sin plan'}
          </Text>
          <Text className="text-[13.5px] text-gris">{textoVence(s.hasta, hoy)}{s.hasta ? ` · ${fechaCorta(s.hasta)}` : ''}</Text>
        </View>
      </View>
      <View className="flex-row gap-s">
        <Cifra valor={String(asistenciasMes)} texto="visitas en 30 días" />
        <Cifra valor={s.ultima ? hace(diasEntre(s.ultima.slice(0, 10), hoy)) : 'nunca'} texto="última visita" />
        <Cifra valor={restantes != null ? String(restantes) : s.hasta ? String(Math.max(0, diasEntre(hoy, s.hasta))) : '—'} texto={restantes != null ? 'clases restantes' : 'días restantes'} />
      </View>
      <View className="flex-row flex-wrap gap-s">
        <Accion icono="id-card" texto="Carnet" onPress={() => router.push(`/carnet?id=${s.id}`)} />
        {wa && puede('recuperar') ? <Accion icono="logo-whatsapp" texto="Escribir" onPress={() => router.push(`/mensaje-recuperacion?socio=${s.id}`)} /> : null}
        <Accion icono="call" texto="Llamar" onPress={() => void llamar()} />
        <Accion icono="time" texto="Visitas" onPress={() => router.push(`/historial?socio=${s.id}`)} />
      </View>
      {puede('cobrar') ? <BotonDegradado texto={s.m_id ? 'Renovar membresía' : 'Asignar plan'} icono="refresh-circle-outline" onPress={() => router.push(`/renovar/${s.id}`)} /> : null}
    </Hoja>
  );
}

function Cifra({ valor, texto }: { valor: string; texto: string }) {
  return (
    <View className="flex-1 items-center rounded-boton bg-fondo px-xs py-m">
      <Text className="font-extra text-[17px] text-tinta" numberOfLines={1}>
        {valor}
      </Text>
      <Text className="text-center text-[11.5px] text-gris" numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}

export function DatosPersonales({ socio: s }: { socio: SocioResumen }) {
  const { puede } = useSesion();
  return (
    <Hoja relleno={espacios.l}>
      <TituloSeccion titulo="Datos del socio" accion={puede('editar_socio') ? 'Editar' : undefined} onAccion={() => router.push(`/socio-form?id=${s.id}`)} />
      <FilaDato etiqueta="Código del carnet" valor={s.codigo_qr} />
      <FilaDato etiqueta="Teléfono" valor={s.telefono ?? 'Sin teléfono'} />
      <FilaDato etiqueta="Documento (CI)" valor={s.documento ?? '—'} />
      <FilaDato etiqueta="Correo" valor={s.correo ?? '—'} />
      <FilaDato etiqueta="Nacimiento" valor={s.nacimiento ? fechaCorta(s.nacimiento) : '—'} />
      <FilaDato etiqueta="Objetivo" valor={s.objetivo ?? '—'} />
      <FilaDato etiqueta="Socio desde" valor={s.creado_en ? fechaCorta(s.creado_en) : '—'} separador={!!s.nota} />
      {s.nota ? <Text className="pt-m text-[13.5px] leading-[19px] text-gris">{s.nota}</Text> : null}
    </Hoja>
  );
}
