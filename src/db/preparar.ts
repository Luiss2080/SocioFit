import type { SQLiteDatabase } from 'expo-sqlite';

import { MODO_DEMO } from '../modoDemo';
import { CUENTAS_DEMO, ORGANIZACIONES_DEMO } from '../lib/demo';
import { guardarAjuste, leerAjuste } from './ajustes';
import { buscarUsuario, crearUsuario } from './cuentas';
import { sembrarDemo } from './demo';
import { migrarBaseDeDatos, migrarCuentas } from './index';

/** Prepara la base de cuentas al abrir la app: migra y, en desarrollo, crea las cuentas de demostración. */
export async function prepararCuentas(db: SQLiteDatabase): Promise<void> {
  await migrarCuentas(db);
  if (MODO_DEMO) {
    for (const c of CUENTAS_DEMO) {
      if (!(await buscarUsuario(db, c.usuario))) await crearUsuario(db, c);
    }
  }
}

/** Prepara la base de una organización: migra, guarda el nombre de una recién registrada y siembra la demostración. */
export async function prepararOrganizacion(db: SQLiteDatabase, organizacion: string, nombreNuevo?: string | null): Promise<void> {
  await migrarBaseDeDatos(db);
  if (organizacion === 'demo' && MODO_DEMO) await sembrarDemo(db);
  if (!(await leerAjuste(db, 'organizacion_nombre'))) {
    const nombre = nombreNuevo?.trim() || ORGANIZACIONES_DEMO[organizacion];
    if (nombre) await guardarAjuste(db, 'organizacion_nombre', nombre);
  }
}
