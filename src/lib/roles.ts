/** Roles y permisos. El dueño administra el gimnasio; recepción controla el ingreso y cobra; el socio ve su carnet. */
export type Rol = 'dueno' | 'recepcion' | 'socio';

export type Accion =
  | 'escanear'
  | 'ver_socios'
  | 'alta_socio'
  | 'editar_socio'
  | 'borrar_socio'
  | 'cobrar'
  | 'anular_pago'
  | 'planes'
  | 'informes'
  | 'recuperar'
  | 'configurar'
  | 'usuarios'
  | 'respaldo';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  dueno: ['escanear', 'ver_socios', 'alta_socio', 'editar_socio', 'borrar_socio', 'cobrar', 'anular_pago', 'planes', 'informes', 'recuperar', 'configurar', 'usuarios', 'respaldo'],
  recepcion: ['escanear', 'ver_socios', 'alta_socio', 'editar_socio', 'cobrar', 'recuperar'],
  socio: [],
};

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
  return !!rol && PERMISOS[rol].includes(accion);
}

export const NOMBRE_ROL: Record<Rol, string> = { dueno: 'Dueño', recepcion: 'Recepción', socio: 'Socio' };

export const esRol = (valor: string): valor is Rol => valor === 'dueno' || valor === 'recepcion' || valor === 'socio';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completa este campo';
  if (limpio.length < 3) return 'Usa al menos 3 caracteres';
  if (limpio.length > 30) return 'Usa como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completa este campo';
  if (clave.length < CLAVE_MIN) return `Usa al menos ${CLAVE_MIN} caracteres`;
  return null;
}
