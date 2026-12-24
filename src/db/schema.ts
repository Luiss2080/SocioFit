// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado. Cada sentencia es idempotente (se puede repetir sin romper nada).
export const MIGRACIONES: string[] = [
  `CREATE TABLE socios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE planes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, precio REAL NOT NULL, dias INTEGER NOT NULL);
CREATE TABLE membresias (id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE, plan_id INTEGER NOT NULL REFERENCES planes(id), inicio TEXT NOT NULL, fin TEXT NOT NULL);
CREATE TABLE ingresos (id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE, fecha TEXT NOT NULL);
CREATE TABLE contactos (id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE, resultado TEXT NOT NULL, fecha TEXT NOT NULL);`,
  // v2 (propuesta): socios con código QR, foto y datos de contacto (HU-02); planes por tipo y por clases;
  // membresías con desde/hasta, estado, congelamiento y clases (HU-01, RP-01, RP-03); asistencias con hora
  // (HU-02, RP-02); pagos; congelamientos; contactos con canal y mensaje (HU-04, RP-04); ajustes clave-valor
  // (días de inactividad, HU-03); avisos leídos y reclamos. Los ingresos de la base pasan a asistencias.
  `ALTER TABLE socios ADD COLUMN codigo_qr TEXT;
ALTER TABLE socios ADD COLUMN foto TEXT;
ALTER TABLE socios ADD COLUMN documento TEXT;
ALTER TABLE socios ADD COLUMN correo TEXT;
ALTER TABLE socios ADD COLUMN nacimiento TEXT;
ALTER TABLE socios ADD COLUMN objetivo TEXT;
ALTER TABLE socios ADD COLUMN nota TEXT;
ALTER TABLE socios ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE socios ADD COLUMN creado_en TEXT;
ALTER TABLE planes ADD COLUMN tipo TEXT NOT NULL DEFAULT 'mensual';
ALTER TABLE planes ADD COLUMN clases INTEGER;
ALTER TABLE planes ADD COLUMN descripcion TEXT;
ALTER TABLE planes ADD COLUMN activo INTEGER NOT NULL DEFAULT 1;
ALTER TABLE membresias ADD COLUMN desde TEXT;
ALTER TABLE membresias ADD COLUMN hasta TEXT;
ALTER TABLE membresias ADD COLUMN estado TEXT NOT NULL DEFAULT 'activa';
ALTER TABLE membresias ADD COLUMN precio REAL NOT NULL DEFAULT 0;
ALTER TABLE membresias ADD COLUMN clases_total INTEGER;
ALTER TABLE membresias ADD COLUMN renovada_de INTEGER;
ALTER TABLE membresias ADD COLUMN creado_en TEXT;
ALTER TABLE contactos ADD COLUMN canal TEXT NOT NULL DEFAULT 'whatsapp';
ALTER TABLE contactos ADD COLUMN mensaje TEXT;
UPDATE membresias SET desde = inicio WHERE desde IS NULL;
UPDATE membresias SET hasta = fin WHERE hasta IS NULL;
UPDATE socios SET codigo_qr = 'S' || substr('0000' || id, -4) WHERE codigo_qr IS NULL;
CREATE TABLE IF NOT EXISTS asistencias (id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE, membresia_id INTEGER REFERENCES membresias(id) ON DELETE SET NULL, fecha TEXT NOT NULL, origen TEXT NOT NULL DEFAULT 'qr', registrado_por TEXT);
CREATE TABLE IF NOT EXISTS pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE, membresia_id INTEGER REFERENCES membresias(id) ON DELETE SET NULL, monto REAL NOT NULL CHECK (monto >= 0), metodo TEXT NOT NULL DEFAULT 'efectivo', concepto TEXT NOT NULL, fecha TEXT NOT NULL, anulado INTEGER NOT NULL DEFAULT 0, registrado_por TEXT);
CREATE TABLE IF NOT EXISTS congelamientos (id INTEGER PRIMARY KEY AUTOINCREMENT, membresia_id INTEGER NOT NULL REFERENCES membresias(id) ON DELETE CASCADE, desde TEXT NOT NULL, hasta TEXT, motivo TEXT);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT);
INSERT INTO asistencias (socio_id, fecha, origen) SELECT socio_id, fecha || 'T08:00:00', 'manual' FROM ingresos WHERE NOT EXISTS (SELECT 1 FROM asistencias);
INSERT OR IGNORE INTO ajustes (clave, valor) VALUES ('dias_inactividad', '10');
CREATE UNIQUE INDEX IF NOT EXISTS idx_socios_codigo ON socios (codigo_qr);
CREATE INDEX IF NOT EXISTS idx_membresias_socio ON membresias (socio_id, hasta);
CREATE INDEX IF NOT EXISTS idx_membresias_hasta ON membresias (hasta);
CREATE INDEX IF NOT EXISTS idx_asistencias_socio ON asistencias (socio_id, fecha);
CREATE INDEX IF NOT EXISTS idx_asistencias_fecha ON asistencias (fecha);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON pagos (fecha);
CREATE INDEX IF NOT EXISTS idx_pagos_socio ON pagos (socio_id);
CREATE INDEX IF NOT EXISTS idx_contactos_socio ON contactos (socio_id, fecha);
CREATE INDEX IF NOT EXISTS idx_congelamientos_membresia ON congelamientos (membresia_id)`,
];

/** Tablas de datos del gimnasio, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['socios', 'planes', 'membresias', 'ingresos', 'contactos', 'asistencias', 'pagos', 'congelamientos', 'ajustes', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con rol y la sesión recordada. Un socio con cuenta se enlaza por su código QR. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, organizacion TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, avatar TEXT, socio TEXT);
CREATE TABLE IF NOT EXISTS sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
