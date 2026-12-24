import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { TarjetaCarnet } from '../src/components/socios/TarjetaCarnet';
import { Text } from '../src/components/Texto';
import { useCarnet } from '../src/components/useMiSocio';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, Pantalla, useDialogos } from '../src/components/ui';
import { compartirPdf } from '../src/lib/archivos';
import { htmlCarnet, svgQR } from '../src/lib/documentos';
import { trazoQR } from '../src/lib/matrizQR';
import { imagenes } from '../src/ui/imagenes';

/** Carnet digital con QR firmado (HU-02): se muestra en la recepción y se comparte en PDF. */
export default function Carnet() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { usuario } = useSesion();
  const { avisar } = useDialogos();
  const esSocio = usuario?.rol === 'socio';
  const { datos, error, cargar } = useCarnet(id && !esSocio ? Number(id) : undefined);
  const [compartiendo, setCompartiendo] = useState(false);

  async function compartir() {
    if (!datos?.socio) return;
    setCompartiendo(true);
    try {
      const { d, tamano } = trazoQR(datos.qr);
      await compartirPdf(htmlCarnet({ gimnasio: datos.gimnasio, nombre: datos.socio.nombre, codigo: datos.socio.codigo_qr, plan: datos.socio.plan, hasta: datos.socio.hasta, qrSvg: svgQR(d, tamano) }), `Carnet ${datos.socio.codigo_qr}`);
    } catch (e) {
      console.error(e);
      void avisar({ titulo: 'No se pudo compartir el carnet', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setCompartiendo(false);
    }
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <Pantalla encabezado={<EncabezadoApp titulo={esSocio ? 'Mi carnet' : 'Carnet del socio'} subtitulo="Muéstralo en la recepción" onAtras={volver} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.socio ? (
        <Aviso titulo={esSocio ? 'Tu cuenta no está enlazada a un carnet' : 'Este socio ya no existe'} mensaje={esSocio ? 'Pídele a la recepción que enlace tu cuenta con tu código de socio.' : undefined} imagen={imagenes.ilustraciones.carnet} />
      ) : (
        <>
          <Aparece>
            <TarjetaCarnet socio={datos.socio} gimnasio={datos.gimnasio} qr={datos.qr} tamanoQR={220} />
          </Aparece>
          <Aparece indice={1}>
            <View className="w-full max-w-[400px] gap-m self-center">
              <BotonDegradado texto="Compartir carnet en PDF" icono="share-outline" onPress={() => void compartir()} cargando={compartiendo} />
              <Text className="px-l text-center text-[12.5px] text-gris">El QR lleva una firma del gimnasio: una copia modificada o de otro gimnasio se rechaza en la recepción. Sube el brillo de la pantalla si el lector tarda.</Text>
            </View>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
