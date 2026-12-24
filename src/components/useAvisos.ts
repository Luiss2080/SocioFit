import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { useSesion } from '../auth';
import { listarInactivos } from '../db/asistencias';
import { indicadorPorMes } from '../db/informes';
import { avisosLeidos, listarReclamos } from '../db/organizacion';
import { listarSocios } from '../db/socios';
import { generarAvisos, type AvisoApp } from '../lib/avisos';
import { diasEntre } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

/** Avisos de la campana con su estado de leído (el socio no ve avisos del gimnasio). */
export function useAvisos() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisarVencimientos, avisarInactivos } = usePreferencias();
  const [avisos, setAvisos] = useState<(AvisoApp & { leido: boolean })[] | null>(null);
  const socio = usuario?.rol === 'socio';

  const cargar = useCallback(async () => {
    if (socio) {
      setAvisos([]);
      return [];
    }
    const hoy = hoyISO();
    const [socios, inactivos, reclamos, leidos, meses] = await Promise.all([listarSocios(db, hoy), listarInactivos(db, hoy), listarReclamos(db), avisosLeidos(db), indicadorPorMes(db, 2, hoy)]);
    const congeladas = await db.getAllAsync<{ id: number; nombre: string; desde: string }>(
      "SELECT s.id, s.nombre, c.desde FROM congelamientos c JOIN membresias m ON m.id = c.membresia_id JOIN socios s ON s.id = m.socio_id WHERE c.hasta IS NULL AND m.estado = 'congelada'",
    );
    const lista = generarAvisos({
      hoy,
      porVencer: socios.filter((s) => s.estado === 'por_vencer').map((s) => ({ id: s.id, nombre: s.nombre, hasta: s.hasta ?? hoy })),
      vencidosSemana: socios.filter((s) => s.estado === 'vencida' && s.hasta && diasEntre(s.hasta, hoy) <= 7).length,
      inactivos: inactivos.inactivos.length,
      congeladasLargas: congeladas.map((c) => ({ id: c.id, nombre: c.nombre, dias: diasEntre(c.desde, hoy) })).filter((c) => c.dias >= 30),
      reclamos,
      renovacionMesAnterior: meses[0]?.porcentaje ?? null,
      avisarVencimientos,
      avisarInactivos,
    }).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(lista);
    return lista;
  }, [db, socio, avisarVencimientos, avisarInactivos]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
