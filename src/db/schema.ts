// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final.
export const MIGRACIONES: string[] = [
  `CREATE TABLE socios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE planes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, precio REAL NOT NULL, dias INTEGER NOT NULL);
CREATE TABLE membresias (id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE, plan_id INTEGER NOT NULL REFERENCES planes(id), inicio TEXT NOT NULL, fin TEXT NOT NULL);
CREATE TABLE ingresos (id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE, fecha TEXT NOT NULL);
CREATE TABLE contactos (id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE, resultado TEXT NOT NULL, fecha TEXT NOT NULL);`,
];

export const TABLAS = ['socios', 'planes', 'membresias', 'ingresos', 'contactos'] as const;
