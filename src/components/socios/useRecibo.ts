import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import type { Pago } from '../../db/membresias';
import { nombreMetodo } from '../../db/membresias';
import { nombreOrganizacion } from '../../db/organizacion';
import { compartirPdf } from '../../lib/archivos';
import { htmlRecibo } from '../../lib/documentos';
import { useDialogos } from '../ui';

/** Genera y comparte el recibo en PDF de un pago (en el navegador abre la impresión). */
export function useRecibo() {
  const db = useSQLiteContext();
  const { avisar } = useDialogos();
  return useCallback(
    async (p: Pago) => {
      try {
        const [gimnasio, m, s] = await Promise.all([
          nombreOrganizacion(db),
          db.getFirstAsync<{ desde: string; hasta: string }>('SELECT m.desde, m.hasta FROM pagos p JOIN membresias m ON m.id = p.membresia_id WHERE p.id = ?', p.id),
          db.getFirstAsync<{ codigo_qr: string }>('SELECT codigo_qr FROM socios WHERE id = ?', p.socio_id),
        ]);
        await compartirPdf(htmlRecibo({ gimnasio, numero: p.id, socio: p.socio, codigo: s?.codigo_qr ?? '', concepto: p.concepto, monto: p.monto, metodo: nombreMetodo(p.metodo), fecha: p.fecha, desde: m?.desde, hasta: m?.hasta }), `Recibo ${p.id}`);
      } catch (e) {
        console.error(e);
        void avisar({ titulo: 'No se pudo generar el recibo', mensaje: 'Intenta de nuevo.', tipo: 'error' });
      }
    },
    [db, avisar],
  );
}
