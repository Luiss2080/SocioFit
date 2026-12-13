# Plan de pruebas — SocioFit

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Membresías y vencimientos

**Pruebas unitarias sugeridas**
- Caso correcto: veo quién vence en 7 días y quién ya venció.
- Caso borde: Renovar antes extiende desde el vencimiento actual.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, abro Vencimientos | Veo quién vence en 7 días y quién ya venció |
| CP-01b | Forzar el caso borde | Renovar antes extiende desde el vencimiento actual |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Ingreso con QR

**Pruebas unitarias sugeridas**
- Caso correcto: se registra la asistencia y muestra su estado.
- Caso borde: Dos lecturas en la misma hora cuentan una vez.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, escaneo el carnet del socio | Se registra la asistencia y muestra su estado |
| CP-02b | Forzar el caso borde | Dos lecturas en la misma hora cuentan una vez |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Alerta de inactividad

**Pruebas unitarias sugeridas**
- Caso correcto: aparece en la lista de inactivos.
- Caso borde: Un plan vencido o congelado no alerta.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, un socio pasa el plazo sin venir | Aparece en la lista de inactivos |
| CP-03b | Forzar el caso borde | Un plan vencido o congelado no alerta |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Mensaje de recuperación

**Pruebas unitarias sugeridas**
- Caso correcto: se abre WhatsApp y queda el contacto anotado.
- Caso borde: No se sugiere repetir antes de siete días.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, toco Escribir en un inactivo | Se abre WhatsApp y queda el contacto anotado |
| CP-04b | Forzar el caso borde | No se sugiere repetir antes de siete días |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Indicador de renovación

**Pruebas unitarias sugeridas**
- Caso correcto: veo vencidos, renovados y porcentaje.
- Caso borde: Sin vencimientos no se divide entre cero.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, abro el indicador del mes | Veo vencidos, renovados y porcentaje |
| CP-05b | Forzar el caso borde | Sin vencimientos no se divide entre cero |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
