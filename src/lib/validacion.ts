/** Validaciones de formularios con los mensajes estándar del SPEC. */

export const MENSAJE_VACIO = 'Completa este campo';

export function validarNombre(texto: string, { minimo = 2, maximo = 60 }: { minimo?: number; maximo?: number } = {}): string | null {
  const t = texto.trim();
  if (!t) return MENSAJE_VACIO;
  if (t.length < minimo) return `Usa al menos ${minimo} caracteres`;
  if (t.length > maximo) return `Usa como máximo ${maximo} caracteres`;
  return null;
}

/** Correo con forma razonable (algo@algo.algo), sin espacios. */
export const correoValido = (texto: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(texto.trim());
