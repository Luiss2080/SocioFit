/**
 * Alerta de inactividad (HU-03), mensaje de recuperación (HU-04) e indicador de renovación (HU-05).
 * Lógica pura con pruebas.
 */
import { diasEntre } from './fechas';
import { estadoMembresia, permiteIngreso, type DatosMembresia } from './membresias';

export const DIAS_INACTIVIDAD_DEFECTO = 10;
/** RP-04: no se sugiere repetir el contacto antes de siete días. */
export const DIAS_ENTRE_CONTACTOS = 7;

export function validarDiasInactividad(texto: string): string | null {
  const n = Number(texto);
  if (!texto.trim()) return 'Completa este campo';
  if (!Number.isInteger(n) || n < 3 || n > 90) return 'Escribe de 3 a 90 días';
  return null;
}

export type SocioActividad = { id: number; nombre: string; ultimaAsistencia: string | null; membresia: (DatosMembresia & { creado?: string }) | null; ultimoContacto: string | null };
export type Inactivo = { id: number; nombre: string; dias: number; nunca: boolean; contactadoHace: number | null; puedeContactar: boolean };

/**
 * Socios que pasaron el plazo sin venir. RP-03: un plan vencido o congelado no alerta (solo cuentan las
 * membresías que permiten entrar). Si nunca vino, se cuenta desde que empezó la membresía.
 * Ordenados de más días a menos.
 */
export function calcularInactivos(socios: SocioActividad[], hoy: string, plazo: number): Inactivo[] {
  const lista: Inactivo[] = [];
  for (const s of socios) {
    if (!s.membresia || !permiteIngreso(estadoMembresia(s.membresia, hoy))) continue;
    const referencia = s.ultimaAsistencia?.slice(0, 10) ?? s.membresia.desde;
    const dias = diasEntre(referencia, hoy);
    if (dias < plazo) continue;
    const contactadoHace = s.ultimoContacto ? diasEntre(s.ultimoContacto.slice(0, 10), hoy) : null;
    lista.push({ id: s.id, nombre: s.nombre, dias, nunca: !s.ultimaAsistencia, contactadoHace, puedeContactar: puedeContactar(s.ultimoContacto, hoy).permitido });
  }
  return lista.sort((a, b) => b.dias - a.dias || a.nombre.localeCompare(b.nombre));
}

/** RP-04: si se contactó hace menos de siete días, no se sugiere repetir; devuelve cuántos días faltan. */
export function puedeContactar(ultimoContacto: string | null, hoy: string): { permitido: boolean; faltan: number } {
  if (!ultimoContacto) return { permitido: true, faltan: 0 };
  const pasaron = diasEntre(ultimoContacto.slice(0, 10), hoy);
  return pasaron >= DIAS_ENTRE_CONTACTOS ? { permitido: true, faltan: 0 } : { permitido: false, faltan: DIAS_ENTRE_CONTACTOS - pasaron };
}

export type ResultadoContacto = 'enviado' | 'respondio' | 'volvera' | 'no_interesado' | 'sin_respuesta' | 'volvio';
export const RESULTADOS_CONTACTO: { valor: ResultadoContacto; texto: string }[] = [
  { valor: 'enviado', texto: 'Mensaje enviado' },
  { valor: 'respondio', texto: 'Respondió' },
  { valor: 'volvera', texto: 'Dijo que vuelve' },
  { valor: 'volvio', texto: 'Volvió a entrenar' },
  { valor: 'sin_respuesta', texto: 'Sin respuesta' },
  { valor: 'no_interesado', texto: 'No le interesa' },
];
export const nombreResultado = (r: string) => RESULTADOS_CONTACTO.find((x) => x.valor === r)?.texto ?? r;

/** Mensaje sugerido para recuperar al socio (se puede editar antes de enviar). */
export function mensajeRecuperacion(nombre: string, gimnasio: string, dias: number): string {
  const primero = nombre.trim().split(/\s+/)[0] || 'hola';
  return `Hola ${primero}, te extrañamos en ${gimnasio}. Hace ${dias} días que no vienes a entrenar. ¿Te ayudamos a retomar? Esta semana te esperamos con tu rutina lista.`;
}

/** Deja solo los dígitos de un teléfono y agrega el código de Bolivia si tiene 8 dígitos. */
export function telefonoWhatsApp(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  if (digitos.length === 8) return `591${digitos}`;
  return digitos.length >= 10 ? digitos : null;
}

/** Enlace de WhatsApp con el mensaje ya escrito. */
export const enlaceWhatsApp = (telefono: string, texto: string) => `https://wa.me/${telefono}?text=${encodeURIComponent(texto)}`;

export type MembresiaMes = { id: number; socio_id: number; desde: string; hasta: string; estado: string };
export type Indicador = { vencieron: number; renovaron: number; porcentaje: number | null; sinRenovar: number };

/**
 * HU-05: de las membresías que vencieron en el mes, cuántas se renovaron (el mismo socio tiene una
 * membresía que empieza después de que empezó la vencida). RP-05: sin vencimientos el porcentaje es null.
 */
export function indicadorRenovacion(todas: MembresiaMes[], mes: string, hoy: string): Indicador {
  const vencidas = todas.filter((m) => m.estado !== 'anulada' && m.hasta.slice(0, 7) === mes && m.hasta < hoy);
  const renovadas = vencidas.filter((v) => todas.some((o) => o.id !== v.id && o.socio_id === v.socio_id && o.estado !== 'anulada' && o.desde > v.desde));
  const vencieron = vencidas.length;
  return { vencieron, renovaron: renovadas.length, porcentaje: vencieron ? Math.round((renovadas.length / vencieron) * 100) : null, sinRenovar: vencieron - renovadas.length };
}
