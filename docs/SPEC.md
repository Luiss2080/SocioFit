# Especificación — SocioFit

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.

**Cliente objetivo:** Gimnasios y academias. **Usuario principal:** dueño del gimnasio.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Cobrar renovaciones a tiempo.
- Registrar asistencia sin demora.
- Reaccionar antes de la baja.
- Traer de vuelta al socio.
- Saber si las acciones funcionan.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Membresías y vencimientos.
- Ingreso con QR.
- Alerta de inactividad.
- Mensaje de recuperación.
- Indicador de renovación.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Renovar antes extiende desde el vencimiento actual.
- **RP-02** Dos lecturas en la misma hora cuentan una vez.
- **RP-03** Un plan vencido o congelado no alerta.
- **RP-04** No se sugiere repetir antes de siete días.
- **RP-05** Sin vencimientos no se divide entre cero.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Membresías y vencimientos

**Como** dueño del gimnasio **quiero** membresías y vencimientos **para** cobrar renovaciones a tiempo.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro Vencimientos, entonces veo quién vence en 7 días y quién ya venció.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Renovar antes extiende desde el vencimiento actual».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Ingreso con QR

**Como** dueño del gimnasio **quiero** ingreso con QR **para** registrar asistencia sin demora.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando escaneo el carnet del socio, entonces se registra la asistencia y muestra su estado.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Dos lecturas en la misma hora cuentan una vez».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Alerta de inactividad

**Como** dueño del gimnasio **quiero** alerta de inactividad **para** reaccionar antes de la baja.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando un socio pasa el plazo sin venir, entonces aparece en la lista de inactivos.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Un plan vencido o congelado no alerta».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Mensaje de recuperación

**Como** dueño del gimnasio **quiero** mensaje de recuperación **para** traer de vuelta al socio.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando toco Escribir en un inactivo, entonces se abre WhatsApp y queda el contacto anotado.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «No se sugiere repetir antes de siete días».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Indicador de renovación

**Como** dueño del gimnasio **quiero** indicador de renovación **para** saber si las acciones funcionan.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro el indicador del mes, entonces veo vencidos, renovados y porcentaje.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Sin vencimientos no se divide entre cero».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Vencimientos con filtros.
- HU-02: Escáner y carnet compartible.
- HU-03: Inactivos ordenados por días.
- HU-04: Contacto y resultado.
- HU-05: Indicador mensual.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `socios`, `planes`, `membresias`, `ingresos`, `contactos`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Renovar antes extiende desde el vencimiento actual.
- Dos lecturas en la misma hora cuentan una vez.
- Un plan vencido o congelado no alerta.
- No se sugiere repetir antes de siete días.
- Sin vencimientos no se divide entre cero.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-sharing | Compartir archivos |
| expo-camera | Fotos y lectura de códigos |
| expo-notifications | Avisos locales |
| Linking | Abrir WhatsApp con mensaje |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **socios**: tabla con nombre, telefono.
- **planes**: tabla con nombre, precio, dias.
- **membresias**: tabla con socio id, plan id, inicio, fin.
- **ingresos**: tabla con socio id, fecha.
- **contactos**: tabla con socio id, resultado, fecha.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Renovar antes extiende desde el vencimiento actual. |
| RP-02 | Dos lecturas en la misma hora cuentan una vez. |
| RP-03 | Un plan vencido o congelado no alerta. |
| RP-04 | No se sugiere repetir antes de siete días. |
| RP-05 | Sin vencimientos no se divide entre cero. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Vencimientos con filtros | membresias(socio_id, plan_id, desde, hasta) |
| HU-02 | RP-02 | Escáner y carnet compartible | socios(codigo_qr), asistencias(socio_id, fecha) |
| HU-03 | RP-03 | Inactivos ordenados por días | ajustes(dias_inactividad) |
| HU-04 | RP-04 | Contacto y resultado | contactos(socio_id, fecha, resultado) |
| HU-05 | RP-05 | Indicador mensual | consulta sobre membresias |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
