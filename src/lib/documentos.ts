/** HTML de los PDF: carnet del socio, recibo de pago e informe del período. Sin dependencias: se prueba en Jest. */
import { fechaCorta } from './fechas';
import { bs } from './informes';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; }
  .banda { background: linear-gradient(90deg, #b91c1c, #ef4444); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .9; font-size: 13px; }
  h2 { font-size: 15px; border-left: 4px solid #ef4444; padding-left: 8px; margin: 22px 0 8px; }
  .kpis { display: flex; gap: 10px; margin-top: 14px; } .kpi { flex: 1; background: #fee2e2; border-radius: 16px; padding: 12px; }
  .kpi b { display: block; font-size: 22px; color: #b91c1c; } .kpi span { font-size: 12px; color: #64748b; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding: 6px 4px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .barra { height: 10px; border-radius: 999px; background: #ef4444; }
  .nota { background: #f1f5f9; border-radius: 12px; padding: 10px 14px; font-size: 12px; color: #475569; margin-top: 14px; }
  .pie { margin-top: 26px; color: #64748b; font-size: 11px; text-align: center; }
`;

const doc = (titulo: string, cuerpo: string, extra = '') =>
  `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${ESTILO}${extra}</style></head><body>${cuerpo}<p class="pie">Generado con SocioFit.</p></body></html>`;

/** SVG del QR: un cuadrado por módulo, con margen blanco. */
export function svgQR(d: string, tamano: number, px = 220): string {
  const m = 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-m} ${-m} ${tamano + m * 2} ${tamano + m * 2}"><rect x="${-m}" y="${-m}" width="${tamano + m * 2}" height="${tamano + m * 2}" fill="#fff"/><path d="${d}" fill="#0f172a"/></svg>`;
}

/** Carnet imprimible o para mandar por mensaje. */
export function htmlCarnet(d: { gimnasio: string; nombre: string; codigo: string; plan: string | null; hasta: string | null; qrSvg: string }): string {
  const extra = `.carnet { max-width: 380px; margin: 18px auto 0; border: 2px dashed #fca5a5; border-radius: 24px; padding: 22px; text-align: center; }
  .carnet h2 { border: none; padding: 0; font-size: 20px; margin: 14px 0 2px; } .codigo { font-size: 22px; font-weight: 800; letter-spacing: 2px; color: #b91c1c; }`;
  return doc(
    `Carnet ${d.codigo}`,
    `<div class="banda"><h1>${escapar(d.gimnasio)}</h1><p>Carnet de socio</p></div>
    <div class="carnet">${d.qrSvg}<h2>${escapar(d.nombre)}</h2><p class="codigo">${escapar(d.codigo)}</p>
    <p>${escapar(d.plan ?? 'Sin plan')}${d.hasta ? ` · vence el ${fechaCorta(d.hasta)}` : ''}</p>
    <p class="nota">Muestra este código en la recepción para registrar tu asistencia. Es personal.</p></div>`,
    extra,
  );
}

/** Recibo de un pago. */
export function htmlRecibo(d: { gimnasio: string; numero: number; socio: string; codigo: string; concepto: string; monto: number; metodo: string; fecha: string; desde?: string | null; hasta?: string | null }): string {
  return doc(
    `Recibo ${d.numero}`,
    `<div class="banda"><h1>${escapar(d.gimnasio)}</h1><p>Recibo N.º ${d.numero} · ${fechaCorta(d.fecha)}</p></div>
    <h2>Datos del pago</h2><table>
    <tr><td>Socio</td><td class="n">${escapar(d.socio)} (${escapar(d.codigo)})</td></tr>
    <tr><td>Concepto</td><td class="n">${escapar(d.concepto)}</td></tr>
    ${d.desde && d.hasta ? `<tr><td>Vigencia</td><td class="n">${fechaCorta(d.desde)} al ${fechaCorta(d.hasta)}</td></tr>` : ''}
    <tr><td>Forma de pago</td><td class="n">${escapar(d.metodo)}</td></tr>
    <tr><td><b>Total</b></td><td class="n"><b>${bs(d.monto)}</b></td></tr></table>
    <p class="nota">Comprobante interno del gimnasio. No es una factura fiscal.</p>`,
  );
}

export type DatosInformePdf = {
  gimnasio: string;
  periodo: string;
  kpis: { titulo: string; valor: string }[];
  porHora: { hora: number; n: number }[];
  porDia: { dia: string; n: number }[];
  porPlan: { plan: string; n: number }[];
  ingresos: { mes: string; total: number }[];
};

/** Informe del período con barras dibujadas en HTML. */
export function htmlInforme(d: DatosInformePdf, generado: string): string {
  const barras = (filas: { etiqueta: string; n: number; texto?: string }[]) => {
    const max = Math.max(1, ...filas.map((f) => f.n));
    return filas.map((f) => `<tr><td>${escapar(f.etiqueta)}</td><td style="width:55%"><div class="barra" style="width:${Math.round((f.n / max) * 100)}%"></div></td><td class="n">${escapar(f.texto ?? String(f.n))}</td></tr>`).join('');
  };
  return doc(
    'Informe del gimnasio',
    `<div class="banda"><h1>${escapar(d.gimnasio)}</h1><p>Informe · ${escapar(d.periodo)} · generado el ${fechaCorta(generado)}</p></div>
    <div class="kpis">${d.kpis.map((k) => `<div class="kpi"><b>${escapar(k.valor)}</b><span>${escapar(k.titulo)}</span></div>`).join('')}</div>
    <h2>Asistencias por hora</h2><table>${barras(d.porHora.map((h) => ({ etiqueta: `${String(h.hora).padStart(2, '0')}:00`, n: h.n })))}</table>
    <h2>Asistencias por día</h2><table>${barras(d.porDia.map((x) => ({ etiqueta: x.dia, n: x.n })))}</table>
    <h2>Socios activos por plan</h2><table>${barras(d.porPlan.map((p) => ({ etiqueta: p.plan, n: p.n })))}</table>
    <h2>Cobrado por mes</h2><table>${barras(d.ingresos.map((i) => ({ etiqueta: i.mes, n: i.total, texto: bs(i.total) })))}</table>
    <p class="nota">Cifras calculadas desde las asistencias y los pagos registrados en el teléfono. Sin datos personales.</p>`,
  );
}
