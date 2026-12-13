# Plan de desarrollo — SocioFit

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor.
- [ ] Estados vacíos, de carga y de error resueltos, con textos en español.
- [ ] Los datos persisten al reiniciar la app.
- [ ] La regla de negocio tiene prueba o verificación manual anotada.
- [ ] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 9 | 13 | 15 |
| 3 | Diferenciador | 5 | 18 | 10 |
| 4 | Piloto y lanzamiento | 12 | 30 | 8 |

Total: **30 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [ ] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [ ] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [ ] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [ ] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [ ] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [ ] Los datos siguen ahí al reiniciar la app.
- [ ] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 9 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Membresías y vencimientos), HU-02 (Ingreso con QR), HU-03 (Alerta de inactividad).

### HU-01 — Membresías y vencimientos

**Como** dueño del gimnasio **quiero** membresías y vencimientos **para** cobrar renovaciones a tiempo.

- **Datos sugeridos:** `membresias(socio_id, plan_id, desde, hasta)`
- **Pantalla:** Vencimientos con filtros
- **Caso borde:** Renovar antes extiende desde el vencimiento actual

**Tareas**
- [ ] **F2-T1** Datos (membresias(socio_id, plan_id, desde, hasta)) con migración y consultas (3.5 h)
- [ ] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Renovar antes extiende desde el vencimiento actual» (4.5 h)
- [ ] **F2-T3** Pantalla (Vencimientos con filtros) (6.5 h)
- [ ] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando abro Vencimientos, entonces veo quién vence en 7 días y quién ya venció.
- [ ] Caso borde: Renovar antes extiende desde el vencimiento actual.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Ingreso con QR

**Como** dueño del gimnasio **quiero** ingreso con QR **para** registrar asistencia sin demora.

- **Datos sugeridos:** `socios(codigo_qr), asistencias(socio_id, fecha)`
- **Pantalla:** Escáner y carnet compartible
- **Caso borde:** Dos lecturas en la misma hora cuentan una vez

**Tareas**
- [ ] **F2-T6** Datos (socios(codigo_qr), asistencias(socio_id, fecha)) con migración y consultas (5 h)
- [ ] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Dos lecturas en la misma hora cuentan una vez» (6 h)
- [ ] **F2-T8** Pantalla (Escáner y carnet compartible) (8.5 h)
- [ ] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2.5 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2.5 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando escaneo el carnet del socio, entonces se registra la asistencia y muestra su estado.
- [ ] Caso borde: Dos lecturas en la misma hora cuentan una vez.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Alerta de inactividad

**Como** dueño del gimnasio **quiero** alerta de inactividad **para** reaccionar antes de la baja.

- **Datos sugeridos:** `ajustes(dias_inactividad)`
- **Pantalla:** Inactivos ordenados por días
- **Caso borde:** Un plan vencido o congelado no alerta

**Tareas**
- [ ] **F2-T11** Datos (ajustes(dias_inactividad)) con migración y consultas (2.5 h)
- [ ] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Un plan vencido o congelado no alerta» (3 h)
- [ ] **F2-T13** Pantalla (Inactivos ordenados por días) (4 h)
- [ ] **F2-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando un socio pasa el plazo sin venir, entonces aparece en la lista de inactivos.
- [ ] Caso borde: Un plan vencido o congelado no alerta.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-01: veo quién vence en 7 días y quién ya venció.
- [ ] HU-02: se registra la asistencia y muestra su estado.
- [ ] HU-03: aparece en la lista de inactivos.
- [ ] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 5 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Mensaje de recuperación), HU-05 (Indicador de renovación).

### HU-04 — Mensaje de recuperación

**Como** dueño del gimnasio **quiero** mensaje de recuperación **para** traer de vuelta al socio.

- **Datos sugeridos:** `contactos(socio_id, fecha, resultado)`
- **Pantalla:** Contacto y resultado
- **Caso borde:** No se sugiere repetir antes de siete días

**Tareas**
- [ ] **F3-T1** Datos (contactos(socio_id, fecha, resultado)) con migración y consultas (2.5 h)
- [ ] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «No se sugiere repetir antes de siete días» (3 h)
- [ ] **F3-T3** Pantalla (Contacto y resultado) (4 h)
- [ ] **F3-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando toco Escribir en un inactivo, entonces se abre WhatsApp y queda el contacto anotado.
- [ ] Caso borde: No se sugiere repetir antes de siete días.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Indicador de renovación

**Como** dueño del gimnasio **quiero** indicador de renovación **para** saber si las acciones funcionan.

- **Datos sugeridos:** `consulta sobre membresias`
- **Pantalla:** Indicador mensual
- **Caso borde:** Sin vencimientos no se divide entre cero

**Tareas**
- [ ] **F3-T6** Datos (consulta sobre membresias) con migración y consultas (3.5 h)
- [ ] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Sin vencimientos no se divide entre cero» (4.5 h)
- [ ] **F3-T8** Pantalla (Indicador mensual) (6.5 h)
- [ ] **F3-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando abro el indicador del mes, entonces veo vencidos, renovados y porcentaje.
- [ ] Caso borde: Sin vencimientos no se divide entre cero.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-04: se abre WhatsApp y queda el contacto anotado.
- [ ] HU-05: veo vencidos, renovados y porcentaje.
- [ ] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [ ] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [ ] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [ ] Capturas de pantalla para el README.
- [ ] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Membresías y vencimientos: datos (membresias(socio_id, plan_id, desde, hasta)) con migración y consultas (3.5 h); `F2-T2` Membresías y vencimientos: reglas en src/lib/ con pruebas, incluido el caso «Renovar antes extiende desde el vencimiento actual» (2.5 h).
- **Día 6:** `F2-T2` Membresías y vencimientos: reglas en src/lib/ con pruebas, incluido el caso «Renovar antes extiende desde el vencimiento actual» (2 h); `F2-T3` Membresías y vencimientos: pantalla (Vencimientos con filtros) (4 h).
- **Día 7:** `F2-T3` Membresías y vencimientos: pantalla (Vencimientos con filtros) (2.5 h); `F2-T4` Membresías y vencimientos: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Membresías y vencimientos: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Membresías y vencimientos: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Ingreso con QR: datos (socios(codigo_qr), asistencias(socio_id, fecha)) con migración y consultas (5 h); `F2-T7` Ingreso con QR: reglas en src/lib/ con pruebas, incluido el caso «Dos lecturas en la misma hora cuentan una vez» (0.5 h).
- **Día 9:** `F2-T7` Ingreso con QR: reglas en src/lib/ con pruebas, incluido el caso «Dos lecturas en la misma hora cuentan una vez» (5.5 h); `F2-T8` Ingreso con QR: pantalla (Escáner y carnet compartible) (0.5 h).
- **Día 10:** `F2-T8` Ingreso con QR: pantalla (Escáner y carnet compartible) (6 h).
- **Día 11:** `F2-T8` Ingreso con QR: pantalla (Escáner y carnet compartible) (2 h); `F2-T9` Ingreso con QR: estados vacíos, carga y errores con mensajes en español (2.5 h); `F2-T10` Ingreso con QR: verificación manual de HU-02 en un teléfono y CHANGELOG (1.5 h).
- **Día 12:** `F2-T10` Ingreso con QR: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F2-T11` Alerta de inactividad: datos (ajustes(dias_inactividad)) con migración y consultas (2.5 h); `F2-T12` Alerta de inactividad: reglas en src/lib/ con pruebas, incluido el caso «Un plan vencido o congelado no alerta» (2.5 h).
- **Día 13:** `F2-T12` Alerta de inactividad: reglas en src/lib/ con pruebas, incluido el caso «Un plan vencido o congelado no alerta» (0.5 h); `F2-T13` Alerta de inactividad: pantalla (Inactivos ordenados por días) (4 h); `F2-T14` Alerta de inactividad: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T15` Alerta de inactividad: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h).
- **Día 14:** `F2-T15` Alerta de inactividad: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h); `F3-T1` Mensaje de recuperación: datos (contactos(socio_id, fecha, resultado)) con migración y consultas (2.5 h); `F3-T2` Mensaje de recuperación: reglas en src/lib/ con pruebas, incluido el caso «No se sugiere repetir antes de siete días» (3 h).

### Fase 3 — Diferenciador
- **Día 15:** `F3-T3` Mensaje de recuperación: pantalla (Contacto y resultado) (4 h); `F3-T4` Mensaje de recuperación: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T5` Mensaje de recuperación: verificación manual de HU-04 en un teléfono y CHANGELOG (1 h).
- **Día 16:** `F3-T6` Indicador de renovación: datos (consulta sobre membresias) con migración y consultas (3.5 h); `F3-T7` Indicador de renovación: reglas en src/lib/ con pruebas, incluido el caso «Sin vencimientos no se divide entre cero» (2.5 h).
- **Día 17:** `F3-T7` Indicador de renovación: reglas en src/lib/ con pruebas, incluido el caso «Sin vencimientos no se divide entre cero» (2 h); `F3-T8` Indicador de renovación: pantalla (Indicador mensual) (4 h).
- **Día 18:** `F3-T8` Indicador de renovación: pantalla (Indicador mensual) (2.5 h); `F3-T9` Indicador de renovación: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T10` Indicador de renovación: verificación manual de HU-05 en un teléfono y CHANGELOG (1.5 h).
- **Día 19:** `F3-T10` Indicador de renovación: verificación manual de HU-05 en un teléfono y CHANGELOG (0.5 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
