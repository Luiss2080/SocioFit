import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';
import { Platform, Vibration } from 'react-native';

import { usePreferencias } from '../../ui/preferencias';

type Tono = 'exito' | 'marca' | 'alerta' | 'peligro';

const SONIDOS = {
  valido: require('../../../assets/sonidos/valido.wav'),
  alerta: require('../../../assets/sonidos/alerta.wav'),
  aviso: require('../../../assets/sonidos/aviso.wav'),
};

/** Sonido y vibración al leer un código, según el resultado y las preferencias. */
export function useRespuesta() {
  const { sonido, vibrar } = usePreferencias();
  const valido = useAudioPlayer(SONIDOS.valido);
  const alerta = useAudioPlayer(SONIDOS.alerta);
  const aviso = useAudioPlayer(SONIDOS.aviso);

  return useCallback(
    (tono: Tono) => {
      if (sonido) {
        const p = tono === 'exito' ? valido : tono === 'marca' ? aviso : alerta;
        try {
          p.seekTo(0);
          p.play();
        } catch {
          // Sin audio disponible (por ejemplo, el navegador bloquea el sonido hasta el primer toque).
        }
      }
      if (vibrar && Platform.OS !== 'web') Vibration.vibrate(tono === 'exito' ? 60 : tono === 'marca' ? [0, 60, 80, 60] : [0, 250, 100, 250]);
    },
    [sonido, vibrar, valido, alerta, aviso],
  );
}
