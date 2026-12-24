import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Platform, View } from 'react-native';

import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa, useDialogos } from '../ui';
import { FotoSocio } from './FotoSocio';

const OPCIONES: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.35, base64: true };

/** La foto queda dentro de la base (data URI): viaja con el respaldo y se borra junto con el socio. */
function aDataUri(r: ImagePicker.ImagePickerResult): string | null {
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  if (a.base64) return `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}`;
  return a.uri.startsWith('data:') ? a.uri : null;
}

/** Foto del socio: tomar con la cámara (en el teléfono), elegir de la galería o quitarla. */
export function SelectorFoto({ nombre, foto, onCambiar }: { nombre: string; foto: string | null; onCambiar: (foto: string | null) => void }) {
  const pal = usePaleta();
  const { opciones, avisar } = useDialogos();

  async function camara() {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) return void avisar({ titulo: 'Sin permiso de cámara', mensaje: 'Puedes elegir una foto de la galería, o dar el permiso desde los ajustes del teléfono.', icono: 'camera-outline' });
    const r = aDataUri(await ImagePicker.launchCameraAsync(OPCIONES));
    if (r) onCambiar(r);
  }

  async function galeria() {
    const r = aDataUri(await ImagePicker.launchImageLibraryAsync(OPCIONES));
    if (r) onCambiar(r);
  }

  function elegir() {
    opciones('Foto del socio', [
      ...(Platform.OS !== 'web' ? [{ icono: 'camera' as const, texto: 'Tomar foto', detalle: 'Con la cámara del teléfono', onPress: () => void camara() }] : []),
      { icono: 'images', texto: Platform.OS === 'web' ? 'Elegir archivo' : 'Elegir de la galería', onPress: () => void galeria() },
      ...(foto ? [{ icono: 'trash' as const, texto: 'Quitar foto', peligro: true, onPress: () => onCambiar(null) }] : []),
    ], 'Sale en su carnet y en la recepción al escanear');
  }

  return (
    <View className="items-center gap-s">
      <Pulsa onPress={elegir} accessibilityLabel={foto ? 'Cambiar la foto' : 'Agregar foto'} className="rounded-pildora">
        <FotoSocio nombre={nombre || 'Socio nuevo'} foto={foto} tamano={104} />
        <View className="absolute bottom-0 right-0 h-[36px] w-[36px] items-center justify-center rounded-pildora border-[3px] border-superficie bg-marca">
          <Ionicons name="camera" size={17} color="#FFFFFF" />
        </View>
      </Pulsa>
      <Text className="text-[13px] font-negrita" style={{ color: pal.acento }}>
        {foto ? 'Cambiar foto' : 'Agregar foto'}
      </Text>
    </View>
  );
}
