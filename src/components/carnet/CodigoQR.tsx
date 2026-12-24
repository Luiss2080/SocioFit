import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { trazoQR } from '../../lib/matrizQR';

/** QR de la entrada, dibujado con SVG (se ve igual en el teléfono, en la web y en el PDF). */
export function CodigoQR({ valor, tamano = 200, etiqueta }: { valor: string; tamano?: number; etiqueta: string }) {
  const { d, tamano: n } = useMemo(() => trazoQR(valor), [valor]);
  const margen = 2;
  return (
    <View className="items-center justify-center rounded-boton bg-white p-s" accessible accessibilityRole="image" accessibilityLabel={etiqueta}>
      <Svg width={tamano} height={tamano} viewBox={`${-margen} ${-margen} ${n + margen * 2} ${n + margen * 2}`}>
        <Rect x={-margen} y={-margen} width={n + margen * 2} height={n + margen * 2} fill="#FFFFFF" />
        <Path d={d} fill="#0F172A" />
      </Svg>
    </View>
  );
}
