import { Image, View } from 'react-native';

import { Avatar } from '../ui';

type Props = { nombre: string; foto: string | null | undefined; tamano?: number; apagado?: boolean; borde?: boolean };

/** Foto del socio o, si no tiene, el círculo con sus iniciales. */
export function FotoSocio({ nombre, foto, tamano = 48, apagado, borde }: Props) {
  if (!foto) return <Avatar nombre={nombre} tamano={tamano} apagado={apagado} />;
  return (
    <View className={borde ? 'rounded-pildora border-[3px] border-white' : ''}>
      <Image
        source={{ uri: foto }}
        accessibilityIgnoresInvertColors
        accessibilityLabel={`Foto de ${nombre}`}
        // El tamaño lo elige cada pantalla.
        style={{ width: tamano, height: tamano, borderRadius: tamano / 2, opacity: apagado ? 0.5 : 1 }}
      />
    </View>
  );
}
