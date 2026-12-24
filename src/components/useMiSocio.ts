import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { useSesion } from '../auth';
import { claveGimnasio } from '../db/asistencias';
import { nombreOrganizacion } from '../db/organizacion';
import { obtenerSocio, socioPorCodigo, type SocioResumen } from '../db/socios';
import { contenidoQR } from '../lib/ingreso';

/** Carga un socio (por id, o el de la cuenta de socio) con el QR firmado de su carnet y el nombre del gimnasio. */
export function useCarnet(id?: number) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const codigo = usuario?.socio ?? null;
  const [datos, setDatos] = useState<{ socio: SocioResumen | null; qr: string; gimnasio: string } | null>(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [clave, gimnasio] = await Promise.all([claveGimnasio(db), nombreOrganizacion(db)]);
      const socio = id ? await obtenerSocio(db, id) : codigo ? await socioPorCodigo(db, codigo) : null;
      setDatos({ socio, gimnasio, qr: socio ? contenidoQR(clave, socio.codigo_qr) : '' });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, id, codigo]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  return { datos, error, cargar };
}
