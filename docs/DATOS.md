# Modelo de datos — SocioFit

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `socios`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |

### `planes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| precio | REAL | Importe en Bs, mayor o igual a 0 |
| dias | INTEGER | Número |

### `membresias`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| socio_id | INTEGER | Referencia a la tabla relacionada |
| plan_id | INTEGER | Referencia a la tabla relacionada |
| inicio | TEXT | Fecha en formato ISO 8601 |
| fin | TEXT | Fecha en formato ISO 8601 |

### `ingresos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| socio_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |

### `contactos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| socio_id | INTEGER | Referencia a la tabla relacionada |
| resultado | TEXT | Texto |
| fecha | TEXT | Fecha en formato ISO 8601 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Membresías y vencimientos

Columnas nuevas en `membresias`:

```sql
ALTER TABLE membresias ADD COLUMN desde TEXT;
ALTER TABLE membresias ADD COLUMN hasta TEXT;
```

- `desde`: fecha en formato iso 8601.
- `hasta`: fecha en formato iso 8601.

Regla a respetar: Renovar antes extiende desde el vencimiento actual.

### HU-02 Ingreso con QR

Columnas nuevas en `socios`:

```sql
ALTER TABLE socios ADD COLUMN codigo_qr TEXT;
```

- `codigo_qr`: texto.

Tabla nueva `asistencias`:

```sql
CREATE TABLE asistencias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  socio_id INTEGER,
  fecha TEXT
);
```

- `socio_id`: referencia a la tabla relacionada.
- `fecha`: fecha en formato iso 8601.

Regla a respetar: Dos lecturas en la misma hora cuentan una vez.

### HU-03 Alerta de inactividad

Tabla nueva `ajustes`:

```sql
CREATE TABLE ajustes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dias_inactividad INTEGER
);
```

- `dias_inactividad`: número.

Regla a respetar: Un plan vencido o congelado no alerta.

### HU-04 Mensaje de recuperación

La tabla `contactos` ya tiene los campos necesarios (socio_id, fecha, resultado).

Regla a respetar: No se sugiere repetir antes de siete días.

### HU-05 Indicador de renovación

No agrega tablas: se resuelve con una consulta sobre membresias.

## 3. Integridad y validaciones
- RP-01: Renovar antes extiende desde el vencimiento actual. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Dos lecturas en la misma hora cuentan una vez. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Un plan vencido o congelado no alerta. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: No se sugiere repetir antes de siete días. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Sin vencimientos no se divide entre cero. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
