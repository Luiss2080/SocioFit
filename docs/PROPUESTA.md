# Especificación de la propuesta — SocioFit

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.

**Cliente objetivo:** Gimnasios y academias. **Usuario principal:** dueño del gimnasio.

**Problema (por validar):** hoy no pueden cobrar renovaciones a tiempo; ni registrar asistencia sin demora; ni reaccionar antes de la baja, o lo hacen a mano.

## 2. Alcance
### Incluido
- Membresías y vencimientos
- Ingreso con QR
- Alerta de inactividad
- Mensaje de recuperación
- Indicador de renovación

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Renovar antes extiende desde el vencimiento actual.
- **RP-02** Dos lecturas en la misma hora cuentan una vez.
- **RP-03** Un plan vencido o congelado no alerta.
- **RP-04** No se sugiere repetir antes de siete días.
- **RP-05** Sin vencimientos no se divide entre cero.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Membresías y vencimientos
**Como** dueño del gimnasio **quiero** membresías y vencimientos **para** cobrar renovaciones a tiempo.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando abro Vencimientos, entonces veo quién vence en 7 días y quién ya venció.
- [x] Caso borde: Renovar antes extiende desde el vencimiento actual.

### HU-02 — Ingreso con QR
**Como** dueño del gimnasio **quiero** ingreso con QR **para** registrar asistencia sin demora.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 4 días.

- [x] Dado que uso la app, cuando escaneo el carnet del socio, entonces se registra la asistencia y muestra su estado.
- [x] Caso borde: Dos lecturas en la misma hora cuentan una vez.

### HU-03 — Alerta de inactividad
**Como** dueño del gimnasio **quiero** alerta de inactividad **para** reaccionar antes de la baja.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando un socio pasa el plazo sin venir, entonces aparece en la lista de inactivos.
- [x] Caso borde: Un plan vencido o congelado no alerta.

### HU-04 — Mensaje de recuperación
**Como** dueño del gimnasio **quiero** mensaje de recuperación **para** traer de vuelta al socio.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando toco Escribir en un inactivo, entonces se abre WhatsApp y queda el contacto anotado.
- [x] Caso borde: No se sugiere repetir antes de siete días.

### HU-05 — Indicador de renovación
**Como** dueño del gimnasio **quiero** indicador de renovación **para** saber si las acciones funcionan.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando abro el indicador del mes, entonces veo vencidos, renovados y porcentaje.
- [x] Caso borde: Sin vencimientos no se divide entre cero.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Vencimientos con filtros |
| HU-02 | Escáner y carnet compartible |
| HU-03 | Inactivos ordenados por días |
| HU-04 | Contacto y resultado |
| HU-05 | Indicador mensual |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `membresias(socio_id, plan_id, desde, hasta)` |
| HU-02 | `socios(codigo_qr), asistencias(socio_id, fecha)` |
| HU-03 | `ajustes(dias_inactividad)` |
| HU-04 | `contactos(socio_id, fecha, resultado)` |
| HU-05 | `consulta sobre membresias` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
