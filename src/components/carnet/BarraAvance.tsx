import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

import { useReducirMovimiento } from '../ui';

/** Barra de avance (por ejemplo, clases usadas del plan) que crece al aparecer. */
export function BarraAvance({ fraccion, color, alto = 10 }: { fraccion: number; color: string; alto?: number }) {
  const reducir = useReducirMovimiento();
  const [valor] = useState(() => new Animated.Value(0));
  const destino = Math.max(0, Math.min(1, fraccion || 0));
  useEffect(() => {
    if (reducir) valor.setValue(destino);
    else Animated.timing(valor, { toValue: destino, duration: 700, useNativeDriver: false }).start();
  }, [destino, reducir, valor]);
  return (
    <View className="w-full overflow-hidden rounded-pildora bg-linea" style={{ height: alto }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(destino * 100) }}>
      <Animated.View style={{ height: alto, borderRadius: alto, backgroundColor: color, width: valor.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}
