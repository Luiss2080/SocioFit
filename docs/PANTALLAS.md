# Pantallas — SocioFit

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/membresias-y-vencimientos.tsx  (HU-01, propuesta)
├── app/ingreso-qr.tsx  (HU-02, propuesta)
├── app/alerta-inactividad.tsx  (HU-03, propuesta)
├── app/mensaje-recuperacion.tsx  (HU-04, propuesta)
└── app/indicador-renovacion.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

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

