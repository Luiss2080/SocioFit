/**
 * Control de ingreso con el carnet QR (HU-02). Lógica pura con pruebas.
 *
 * El QR del carnet lleva el código del socio y una firma corta hecha con la clave secreta del gimnasio:
 *   SFIT1.<CODIGO>.<FIRMA>      por ejemplo SFIT1.S0012.3f9c1a
 * Así la recepción valida sin internet que el carnet no fue inventado ni es de otro gimnasio.
 */
import { sha256 } from './hash';
import { estadoMembresia, permiteIngreso, type DatosMembresia, type EstadoMembresia } from './membresias';

export const PREFIJO = 'SFIT1';
const LARGO_FIRMA = 6;
/** RP-02: dos lecturas dentro de esta ventana cuentan una vez. */
export const VENTANA_MINUTOS = 60;

export const normalizarCodigo = (t: string) => t.trim().toUpperCase().replace(/\s+/g, '');

export const firmar = (clave: string, codigo: string) => sha256(`${clave}|${normalizarCodigo(codigo)}`).slice(0, LARGO_FIRMA);

/** Texto que va dentro del QR del carnet. */
export const contenidoQR = (clave: string, codigo: string) => `${PREFIJO}.${normalizarCodigo(codigo)}.${firmar(clave, codigo)}`;

export type CodigoLeido = { tipo: 'firmado'; codigo: string; firma: string } | { tipo: 'simple'; codigo: string } | { tipo: 'vacio' };

/** Interpreta lo que leyó la cámara o lo que escribió la recepción. */
export function leerCodigo(texto: string): CodigoLeido {
  const limpio = normalizarCodigo(texto);
  if (!limpio) return { tipo: 'vacio' };
  const partes = limpio.split('.');
  if (partes[0] === PREFIJO && partes.length === 3 && partes.every(Boolean)) return { tipo: 'firmado', codigo: partes[1], firma: partes[2].toLowerCase() };
  return { tipo: 'simple', codigo: limpio };
}

/** Siguiente código de socio libre: S0001, S0002… */
export function siguienteCodigo(existentes: string[]): string {
  let mayor = 0;
  for (const c of existentes) {
    const m = /^S(\d+)$/.exec(c);
    if (m) mayor = Math.max(mayor, Number(m[1]));
  }
  return `S${String(mayor + 1).padStart(4, '0')}`;
}

/** Clave secreta nueva del gimnasio para firmar los carnets. */
export function generarClave(): string {
  let clave = '';
  for (let i = 0; i < 4; i++) clave += Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0');
  return clave;
}

/** RP-02: si la última asistencia fue hace menos de una hora, la nueva lectura no cuenta otra vez. */
export function esLecturaRepetida(ultima: string | null, ahora: Date): boolean {
  if (!ultima) return false;
  const dif = (ahora.getTime() - new Date(ultima).getTime()) / 60000;
  return dif >= 0 && dif < VENTANA_MINUTOS;
}

export type ResultadoIngreso =
  | { estado: 'valido'; membresia: EstadoMembresia }
  | { estado: 'repetido'; ultima: string }
  | { estado: 'vencida' | 'congelada' | 'sin_clases' | 'futura' | 'sin_membresia' }
  | { estado: 'firma' | 'desconocido' | 'vacio' };

export type DatosIngreso = {
  leido: CodigoLeido;
  clave: string;
  socio: { id: number; codigo_qr: string } | null;
  membresia: DatosMembresia | null;
  ultimaAsistencia: string | null;
  ahora: Date;
  hoy: string;
};

/** Decide qué pasa con una lectura: válida (cuenta), repetida (no cuenta otra vez) o rechazada con motivo. */
export function validarIngreso(d: DatosIngreso): ResultadoIngreso {
  if (d.leido.tipo === 'vacio') return { estado: 'vacio' };
  if (d.leido.tipo === 'firmado' && firmar(d.clave, d.leido.codigo) !== d.leido.firma) return { estado: 'firma' };
  if (!d.socio) return { estado: 'desconocido' };
  if (!d.membresia) return { estado: 'sin_membresia' };
  const e = estadoMembresia(d.membresia, d.hoy);
  if (e === 'anulada') return { estado: 'sin_membresia' };
  if (!permiteIngreso(e)) return { estado: e as 'vencida' | 'congelada' | 'sin_clases' | 'futura' };
  if (esLecturaRepetida(d.ultimaAsistencia, d.ahora)) return { estado: 'repetido', ultima: d.ultimaAsistencia! };
  return { estado: 'valido', membresia: e };
}

type Tono = 'exito' | 'marca' | 'alerta' | 'peligro';
export const PRESENTACION_INGRESO: Record<ResultadoIngreso['estado'], { titulo: string; tono: Tono; icono: 'checkmark-circle' | 'repeat' | 'close-circle' | 'snow' | 'time' | 'alert-circle' | 'help-circle' | 'shield' }> = {
  valido: { titulo: 'Puede pasar', tono: 'exito', icono: 'checkmark-circle' },
  repetido: { titulo: 'Ya registrado', tono: 'marca', icono: 'repeat' },
  vencida: { titulo: 'Membresía vencida', tono: 'peligro', icono: 'close-circle' },
  congelada: { titulo: 'Membresía congelada', tono: 'alerta', icono: 'snow' },
  sin_clases: { titulo: 'Sin clases disponibles', tono: 'alerta', icono: 'alert-circle' },
  futura: { titulo: 'Todavía no empieza', tono: 'alerta', icono: 'time' },
  sin_membresia: { titulo: 'Sin membresía', tono: 'peligro', icono: 'close-circle' },
  firma: { titulo: 'Carnet no válido', tono: 'peligro', icono: 'shield' },
  desconocido: { titulo: 'Código desconocido', tono: 'peligro', icono: 'help-circle' },
  vacio: { titulo: 'Sin código', tono: 'peligro', icono: 'help-circle' },
};

/** Explicación corta de cada resultado (lo que lee la recepción). */
export function detalleIngreso(r: ResultadoIngreso, extra: { diasParaVencer?: number; clasesRestantes?: number | null } = {}): string {
  switch (r.estado) {
    case 'valido':
      if (extra.clasesRestantes != null) return `Asistencia registrada. Le quedan ${extra.clasesRestantes} ${extra.clasesRestantes === 1 ? 'clase' : 'clases'}.`;
      if (r.membresia === 'por_vencer') return `Asistencia registrada. Su membresía vence ${extra.diasParaVencer === 0 ? 'hoy' : `en ${extra.diasParaVencer} ${extra.diasParaVencer === 1 ? 'día' : 'días'}`}: recuérdale renovar.`;
      return 'Asistencia registrada. Membresía al día.';
    case 'repetido':
      return 'Dos lecturas en la misma hora cuentan una vez: no se registró otra asistencia.';
    case 'vencida':
      return 'Su membresía ya venció. Renuévala para que pueda entrar.';
    case 'congelada':
      return 'La membresía está congelada. Descongélala desde su ficha si vuelve a entrenar.';
    case 'sin_clases':
      return 'Usó todas las clases de su plan. Renueva para cargar más.';
    case 'futura':
      return 'Su membresía nueva empieza más adelante.';
    case 'sin_membresia':
      return 'El socio no tiene una membresía. Asígnale un plan desde su ficha.';
    case 'firma':
      return 'El QR no fue generado por este gimnasio o fue modificado.';
    default:
      return 'No hay ningún socio con ese código.';
  }
}
