# Pantallas — SocioFit

## Mapa de navegación
```
app/login.tsx · app/registro.tsx · app/bienvenida.tsx   (sin sesión)
app/index.tsx  (Panel del gimnasio o inicio del socio)
├── app/socios.tsx → app/socio/[id].tsx → app/socio-form.tsx
│   ├── app/renovar/[id].tsx   (cobro y recibo)
│   └── app/congelar/[id].tsx
├── app/membresias-y-vencimientos.tsx  (HU-01)
├── app/ingreso-qr.tsx                 (HU-02) · app/carnet.tsx
├── app/alerta-inactividad.tsx         (HU-03) → app/mensaje-recuperacion.tsx (HU-04)
├── app/indicador-renovacion.tsx       (HU-05) · app/informes.tsx
├── app/planes.tsx → app/plan-form.tsx
├── app/historial.tsx · app/pagos.tsx · app/avisos.tsx
└── app/ajustes.tsx → preferencias, usuarios, respaldo, ayuda, reclamos, acerca
```
Las pantallas de la plantilla (`nuevo`, `detalle/[id]`) se reemplazaron por `socio-form` y `socio/[id]`.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Membresías y vencimientos — `app/membresias-y-vencimientos.tsx`

**Qué muestra:** Vencimientos con filtros.

**Objetivo:** cobrar renovaciones a tiempo.

```
┌──────────────────────────────┐
│ ← Membresías y vencimientos  │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro Vencimientos → veo quién vence en 7 días y quién ya venció.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Renovar antes extiende desde el vencimiento actual.» |

### HU-02 Ingreso con QR — `app/ingreso-qr.tsx`

**Qué muestra:** Escáner y carnet compartible.

**Objetivo:** registrar asistencia sin demora.

```
┌──────────────────────────────┐
│ ← Ingreso con QR             │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** escaneo el carnet del socio → se registra la asistencia y muestra su estado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Dos lecturas en la misma hora cuentan una vez.» |

### HU-03 Alerta de inactividad — `app/alerta-inactividad.tsx`

**Qué muestra:** Inactivos ordenados por días.

**Objetivo:** reaccionar antes de la baja.

```
┌──────────────────────────────┐
│ ← Alerta de inactividad      │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** un socio pasa el plazo sin venir → aparece en la lista de inactivos.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un plan vencido o congelado no alerta.» |

### HU-04 Mensaje de recuperación — `app/mensaje-recuperacion.tsx`

**Qué muestra:** Contacto y resultado.

**Objetivo:** traer de vuelta al socio.

```
┌──────────────────────────────┐
│ ← Mensaje de recuperación    │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** toco Escribir en un inactivo → se abre WhatsApp y queda el contacto anotado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se sugiere repetir antes de siete días.» |

### HU-05 Indicador de renovación — `app/indicador-renovacion.tsx`

**Qué muestra:** Indicador mensual.

**Objetivo:** saber si las acciones funcionan.

```
┌──────────────────────────────┐
│ ← Indicador de renovación    │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro el indicador del mes → veo vencidos, renovados y porcentaje.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Sin vencimientos no se divide entre cero.» |

