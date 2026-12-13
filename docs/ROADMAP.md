# Roadmap de SocioFit

> Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.
- **Usuario:** Gimnasios y academias.
- **Duración estimada:** 30 días (40 tareas, ~180.5 horas).
- **Servidor:** no se necesita.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 9 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 5 | 4 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 6 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando abro Vencimientos, veo quién vence en 7 días y quién ya venció; cuando escaneo el carnet del socio, se registra la asistencia y muestra su estado; cuando un socio pasa el plazo sin venir, aparece en la lista de inactivos.

### Hito 3 — Diferenciador
**Demo:** Cuando toco Escribir en un inactivo, se abre WhatsApp y queda el contacto anotado; cuando abro el indicador del mes, veo vencidos, renovados y porcentaje.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Membresías y vencimientos; HU-02 Ingreso con QR; HU-03 Alerta de inactividad.
- **Depende de:** fase 1.
- **Duración:** 9 días, 54.5 horas.
- **Entregables:**
  - Membresías y vencimientos: Vencimientos con filtros
  - Ingreso con QR: Escáner y carnet compartible
  - Alerta de inactividad: Inactivos ordenados por días
- **Criterio de salida:**
  - HU-01: veo quién vence en 7 días y quién ya venció.
  - HU-02: se registra la asistencia y muestra su estado.
  - HU-03: aparece en la lista de inactivos.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Mensaje de recuperación; HU-05 Indicador de renovación.
- **Depende de:** fase 2.
- **Duración:** 5 días, 30 horas.
- **Entregables:**
  - Mensaje de recuperación: Contacto y resultado
  - Indicador de renovación: Indicador mensual
- **Criterio de salida:**
  - HU-04: se abre WhatsApp y queda el contacto anotado.
  - HU-05: veo vencidos, renovados y porcentaje.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
