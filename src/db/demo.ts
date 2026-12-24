/** Siembra el gimnasio de demostración (una sola vez): planes, socios, membresías, asistencias, pagos y contactos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { aleatorio, PLANES_DEMO, sociosDemo } from '../lib/demo';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { leerAjuste, guardarAjuste } from './ajustes';

const METODOS = ['efectivo', 'efectivo', 'qr', 'qr', 'transferencia', 'tarjeta'];

/** Fecha y hora local (ISO con zona) de un día y una hora. */
function aLas(dia: string, hora: number, minuto: number): string {
  const [a, m, d] = dia.split('-').map(Number);
  return new Date(a, m - 1, d, hora, minuto).toISOString();
}

export async function sembrarDemo(db: SQLiteDatabase, hoy = hoyISO()): Promise<void> {
  if (await leerAjuste(db, 'demo_sembrada')) return;
  const azar = aleatorio(2026);
  await db.withTransactionAsync(async () => {
    const planes: { id: number; dias: number; precio: number; clases: number | null; nombre: string }[] = [];
    for (const p of PLANES_DEMO) {
      const r = await db.runAsync('INSERT INTO planes (nombre, tipo, precio, dias, clases, descripcion) VALUES (?, ?, ?, ?, ?, ?)', p.nombre, p.tipo, p.precio, p.dias, p.clases, p.descripcion);
      planes.push({ id: r.lastInsertRowId, dias: p.dias, precio: p.precio, clases: p.clases, nombre: p.nombre });
    }
    await db.runAsync('INSERT INTO planes (nombre, tipo, precio, dias, clases, descripcion, activo) VALUES (?, ?, ?, ?, ?, ?, 0)', 'Promoción verano', 'mensual', 180, 30, null, 'Plan de temporada que ya no se vende.');

    for (const s of sociosDemo(42, 7)) {
      const plan = planes[s.plan];
      const hasta = sumarDias(hoy, s.vence);
      const calculado = sumarDias(hasta, -(plan.dias - 1));
      const desde = calculado > hoy ? sumarDias(hoy, -3) : calculado;
      const r = await db.runAsync(
        'INSERT INTO socios (nombre, telefono, codigo_qr, objetivo, favorito, creado_en, documento) VALUES (?, ?, ?, ?, ?, ?, ?)',
        s.nombre, s.telefono, s.codigo, s.objetivo, s.favorito ? 1 : 0, aLas(sumarDias(desde, s.renovo ? -plan.dias : 0), 9, 0), String(4000000 + Math.floor(azar() * 5000000)),
      );
      const socio = r.lastInsertRowId;
      let anterior: number | null = null;
      if (s.renovo) {
        const ah = sumarDias(desde, -1);
        const ad = sumarDias(ah, -(plan.dias - 1));
        const x = await db.runAsync("INSERT INTO membresias (socio_id, plan_id, inicio, fin, desde, hasta, estado, precio, clases_total, creado_en) VALUES (?, ?, ?, ?, ?, ?, 'activa', ?, ?, ?)", socio, plan.id, ad, ah, ad, ah, plan.precio, plan.clases, aLas(ad, 10, 0));
        anterior = x.lastInsertRowId;
        await db.runAsync('INSERT INTO pagos (socio_id, membresia_id, monto, metodo, concepto, fecha, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?)', socio, anterior, plan.precio, METODOS[Math.floor(azar() * METODOS.length)], `Alta: ${plan.nombre}`, aLas(ad, 10, 5), 'carla');
      }
      const m = await db.runAsync(
        'INSERT INTO membresias (socio_id, plan_id, inicio, fin, desde, hasta, estado, precio, clases_total, renovada_de, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        socio, plan.id, desde, hasta, desde, hasta, s.congelada ? 'congelada' : 'activa', plan.precio, plan.clases, anterior, aLas(desde, 10, 0),
      );
      const mem = m.lastInsertRowId;
      await db.runAsync('INSERT INTO pagos (socio_id, membresia_id, monto, metodo, concepto, fecha, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?)', socio, mem, plan.precio, METODOS[Math.floor(azar() * METODOS.length)], `${anterior ? 'Renovación' : 'Alta'}: ${plan.nombre}`, aLas(desde <= hoy ? desde : hoy, 18, 30), 'diego');
      if (s.congelada) await db.runAsync('INSERT INTO congelamientos (membresia_id, desde, motivo) VALUES (?, ?, ?)', mem, sumarDias(hoy, -5), 'Viaje de trabajo');

      // Asistencias: desde que empezó (como mucho 75 días atrás) hasta la última visita, con su frecuencia.
      if (s.ultima != null) {
        const inicio = sumarDias(hoy, -75) > (anterior ? sumarDias(desde, -plan.dias) : desde) ? sumarDias(hoy, -75) : anterior ? sumarDias(desde, -plan.dias) : desde;
        const fin = sumarDias(hoy, -s.ultima);
        const manana = azar() < 0.4;
        let clases = 0;
        for (let d = fin; d >= inicio; d = sumarDias(d, -Math.max(1, Math.round(7 / s.frecuencia + (azar() - 0.5) * 2)))) {
          if (plan.clases && d >= desde && clases >= plan.clases - 2) continue;
          if (plan.clases && d >= desde) clases++;
          const hora = manana ? 6 + Math.floor(azar() * 4) : 17 + Math.floor(azar() * 4);
          if (d === hoy && hora > new Date().getHours()) continue;
          await db.runAsync('INSERT INTO asistencias (socio_id, membresia_id, fecha, origen, registrado_por) VALUES (?, ?, ?, ?, ?)', socio, d >= desde ? mem : anterior, aLas(d, hora, Math.floor(azar() * 60)), azar() < 0.85 ? 'qr' : 'manual', 'diego');
        }
      }
      // Contactos de recuperación con los que hace tiempo que no vienen.
      if (s.ultima != null && s.ultima >= 12 && azar() < 0.6) {
        await db.runAsync("INSERT INTO contactos (socio_id, resultado, fecha, canal, mensaje) VALUES (?, ?, ?, 'whatsapp', ?)", socio, azar() < 0.5 ? 'volvera' : 'sin_respuesta', aLas(sumarDias(hoy, -Math.floor(2 + azar() * 10)), 11, 0), 'Hola, te extrañamos en el gimnasio.');
      }
    }
    await db.runAsync("INSERT INTO reclamos (tema, detalle, estado, creado_en, actualizado_en, nota) VALUES ('Lector de QR', 'El lector tardó en leer un carnet con el brillo bajo.', 'resuelto', ?, ?, 'Sube el brillo del teléfono del socio o usa el ingreso manual.')", aLas(sumarDias(hoy, -6), 9, 0), aLas(sumarDias(hoy, -2), 9, 0));
  });
  await guardarAjuste(db, 'demo_sembrada', '1');
}
