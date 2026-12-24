import { useState } from 'react';
import type { TextProps } from 'react-native';

import { numero } from '../../lib/format';
import { Text } from '../Texto';
import { useProgreso } from './useProgreso';

type Props = Omit<TextProps, 'children'> & {
  valor: number;
  /** Cómo se escribe el número; por defecto con separador de miles. */
  formato?: (n: number) => string;
  /** Muestra puntos en lugar del número. */
  oculto?: boolean;
};

/** Número que sube desde el valor anterior hasta el nuevo (contador animado de CrucePass). */
export function ContadorMonto({ valor, formato = numero, oculto, ...resto }: Props) {
  // Cuando cambia el valor, se anima desde el anterior (ajuste de estado durante el render).
  const [previo, setPrevio] = useState(valor);
  const [desde, setDesde] = useState(0);
  if (valor !== previo) {
    setPrevio(valor);
    setDesde(previo);
  }
  const p = useProgreso(800, valor);
  const actual = desde + (valor - desde) * p;
  return (
    <Text {...resto} accessibilityLabel={oculto ? 'Monto oculto' : formato(valor)}>
      {oculto ? '•••' : formato(p >= 1 ? valor : actual)}
    </Text>
  );
}
