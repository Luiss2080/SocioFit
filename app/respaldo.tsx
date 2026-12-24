import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { compartirTexto, elegirArchivoTexto } from '../src/lib/archivos';
import { fechaCorta } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { vaciarDatosPersonales } from '../src/db/organizacion';
import { crearRespaldo, leerRespaldo, restaurarRespaldo, resumenRespaldo } from '../src/lib/respaldo';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Respaldo: guardar todos los datos del gimnasio en un archivo y restaurarlos en otro teléfono. */
export default function Respaldo() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const [trabajando, setTrabajando] = useState<'exportar' | 'importar' | null>(null);

  async function exportar() {
    setTrabajando('exportar');
    try {
      const r = await crearRespaldo(db, usuario?.organizacion ?? null);
      await compartirTexto(`sociofit-respaldo-${hoyISO()}.json`, JSON.stringify(r), 'application/json');
      const n = resumenRespaldo(r);
      void avisar({ titulo: 'Respaldo listo', mensaje: `${n.socios} socios, ${n.membresias} membresías, ${n.asistencias} asistencias y ${n.pagos} pagos. Guárdalo en tu correo o en la nube.`, tipo: 'exito' });
    } catch (e) {
      void avisar({ titulo: 'No se pudo crear el respaldo', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  async function importar() {
    setTrabajando('importar');
    try {
      const archivo = await elegirArchivoTexto();
      if (!archivo) return;
      const r = leerRespaldo(archivo.texto);
      const n = resumenRespaldo(r);
      const ok = await confirmar({
        titulo: 'Restaurar el respaldo',
        mensaje: `Del ${fechaCorta(r.creado.slice(0, 10))}: ${n.socios} socios, ${n.membresias} membresías, ${n.asistencias} asistencias y ${n.pagos} pagos. Reemplaza todos los datos actuales del gimnasio y no se puede deshacer.`,
        icono: 'cloud-upload-outline',
        textoAceptar: 'Restaurar',
        peligro: true,
      });
      if (!ok) return;
      await restaurarRespaldo(db, r);
      await avisar({ titulo: 'Datos restaurados', tipo: 'exito' });
      router.replace('/');
    } catch (e) {
      void avisar({ titulo: 'No se pudo restaurar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  /** Privacidad: borra los datos de las personas después de dos confirmaciones. */
  async function vaciar() {
    const primero = await confirmar({
      titulo: 'Borrar datos personales',
      mensaje: 'Se borran todos los socios con sus membresías, pagos, asistencias, contactos y reclamos. Los planes, los ajustes y las cuentas se quedan. Guarda un respaldo antes si lo puedes necesitar.',
      icono: 'trash-outline',
      textoAceptar: 'Continuar',
      peligro: true,
    });
    if (!primero) return;
    const segundo = await confirmar({ titulo: '¿Seguro?', mensaje: 'Esta acción no se puede deshacer.', icono: 'warning-outline', textoAceptar: 'Borrar datos', peligro: true });
    if (!segundo) return;
    try {
      await vaciarDatosPersonales(db);
      await avisar({ titulo: 'Datos borrados', mensaje: 'Ya no quedan datos de socios en este teléfono.', tipo: 'exito' });
      router.replace('/');
    } catch {
      void avisar({ titulo: 'No se pudo vaciar', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Respaldo de datos" subtitulo="Guarda o restaura un archivo" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} className="gap-m items-stretch">
          <Image source={imagenes.ilustraciones.respaldo} style={{ width: '100%', height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="text-gris text-[14px] leading-[20px] text-center">Los socios, pagos y asistencias viven solo en este teléfono. Guarda un respaldo cada semana y antes de cambiar de teléfono.</Text>
          <BotonDegradado texto="Guardar respaldo" icono="cloud-download-outline" onPress={exportar} cargando={trabajando === 'exportar'} />
          <BotonDegradado texto="Restaurar desde archivo" icono="cloud-upload-outline" variante="contorno" onPress={importar} cargando={trabajando === 'importar'} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Qué incluye" />
          <FilaDato etiqueta="Socios con foto y planes" valor="Sí" />
          <FilaDato etiqueta="Membresías, congelamientos y pagos" valor="Sí" />
          <FilaDato etiqueta="Asistencias y contactos de recuperación" valor="Sí" />
          <FilaDato etiqueta="Ajustes, clave del QR y reclamos" valor="Sí" />
          <FilaDato etiqueta="Usuarios y contraseñas" valor="No (quedan en el teléfono)" separador={false} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="Borrar datos" subtitulo="Si dejas de usar la app o la pasas a otra persona" />
          <BotonDegradado texto="Borrar datos personales" icono="trash-outline" variante="peligro" onPress={vaciar} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
