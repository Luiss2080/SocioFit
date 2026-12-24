import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { useSesion } from '../auth';

/** Id del socio de la cuenta de socio (undefined mientras carga; null si no es socio o no está enlazado). */
export function useSocioDeCuenta(): number | null | undefined {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const codigo = usuario?.rol === 'socio' ? (usuario.socio ?? null) : null;
  const [hallado, setHallado] = useState<{ codigo: string; id: number | null } | null>(null);
  useEffect(() => {
    if (!codigo) return;
    let vivo = true;
    void db.getFirstAsync<{ id: number }>('SELECT id FROM socios WHERE codigo_qr = ?', codigo).then((f) => {
      if (vivo) setHallado({ codigo, id: f?.id ?? null });
    });
    return () => {
      vivo = false;
    };
  }, [db, codigo]);
  if (!codigo) return null;
  return hallado?.codigo === codigo ? hallado.id : undefined;
}
