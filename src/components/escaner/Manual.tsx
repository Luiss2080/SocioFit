import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { claveGimnasio } from '../../db/asistencias';
import { listarSocios } from '../../db/socios';
import { contenidoQR } from '../../lib/ingreso';
import { hoyISO } from '../../lib/format';
import { MODO_DEMO } from '../../modoDemo';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, Hoja } from '../ui';

type Prueba = { texto: string; valor: string };

/** Carnets reales de la base para probar el escáner en desarrollo (como el acceso rápido del login). */
async function codigosDePrueba(db: ReturnType<typeof useSQLiteContext>): Promise<Prueba[]> {
  const [clave, socios] = await Promise.all([claveGimnasio(db), listarSocios(db)]);
  const hoy = hoyISO();
  const lista: Prueba[] = [];
  const alDia = socios.find((s) => (s.estado === 'activa' || s.estado === 'por_vencer') && (!s.ultima || s.ultima.slice(0, 10) < hoy));
  const vino = socios.find((s) => s.ultima && Date.now() - new Date(s.ultima).getTime() < 3600000);
  const vencido = socios.find((s) => s.estado === 'vencida');
  const congelado = socios.find((s) => s.estado === 'congelada');
  if (alDia) lista.push({ texto: `Al día (${alDia.codigo_qr})`, valor: contenidoQR(clave, alDia.codigo_qr) });
  if (vino) lista.push({ texto: `Vino hace poco (${vino.codigo_qr})`, valor: contenidoQR(clave, vino.codigo_qr) });
  if (vencido) lista.push({ texto: `Vencido (${vencido.codigo_qr})`, valor: contenidoQR(clave, vencido.codigo_qr) });
  if (congelado) lista.push({ texto: `Congelado (${congelado.codigo_qr})`, valor: contenidoQR(clave, congelado.codigo_qr) });
  lista.push({ texto: 'De otro gimnasio', valor: 'SFIT1.S0001.000000' });
  return lista;
}

/** Ingreso manual del código del carnet: la alternativa real cuando no hay cámara, permiso o es la web. */
export function Manual({ onLeer, onCamara }: { onLeer: (texto: string) => void; onCamara?: () => void }) {
  const db = useSQLiteContext();
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pruebas, setPruebas] = useState<Prueba[]>([]);

  useEffect(() => {
    if (MODO_DEMO) void codigosDePrueba(db).then(setPruebas);
  }, [db]);

  function validar() {
    if (!codigo.trim()) return setError('Escribe el código del carnet');
    setError(null);
    onLeer(codigo);
    setCodigo('');
  }

  return (
    <Hoja relleno={espacios.xl} className="w-full max-w-hoja gap-l">
      <View className="gap-xs">
        <Text accessibilityRole="header" className="font-extra text-[19px] text-tinta">
          Escribe el código
        </Text>
        <Text className="text-[13.5px] leading-[19px] text-gris">El que está debajo del QR en el carnet del socio (por ejemplo S0012). Se valida en el teléfono, sin internet.</Text>
      </View>
      <Campo
        etiqueta="Código del carnet"
        icono="id-card"
        placeholder="Ej.: S0012"
        value={codigo}
        onChangeText={(t) => {
          setCodigo(t);
          setError(null);
        }}
        error={error}
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={validar}
        autoFocus
      />
      <BotonDegradado texto="Registrar ingreso" icono="checkmark-circle-outline" onPress={validar} />
      {onCamara ? <BotonDegradado texto="Usar la cámara" icono="camera-outline" variante="contorno" onPress={onCamara} /> : null}
      {pruebas.length ? (
        <View className="gap-s">
          <Text className="font-extra text-[13px] text-gris">Probar con (modo demostración)</Text>
          <Chips<string> etiqueta="Códigos de prueba" valor="" onCambiar={(v) => onLeer(v)} opciones={pruebas.map((p) => ({ valor: p.valor, texto: p.texto }))} />
        </View>
      ) : null}
    </Hoja>
  );
}
