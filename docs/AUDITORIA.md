# Auditoría — SocioFit

Revisión hecha al cerrar la versión 0.1.0 (24/12/2026).

## Hallazgos

| Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|
| Datos | La plantilla tenía `nuevo`/`detalle` genéricos sin editar ni borrar | Alta | Reemplazados por `socio-form` (alta y edición) y `socio/[id]` (borrar con confirmación y sus datos relacionados) |
| Datos | Las migraciones podían repetirse si se abría la base dos veces | Media | `migrar` serializado e idempotente: ignora «duplicate column/already exists» |
| Datos | La tabla `ingresos` de la plantilla no distinguía origen ni repetidos | Media | Migrada a `asistencias` con origen (QR o manual) y regla RP-02 |
| Seguridad | Un QR copiado o de otro gimnasio podía pasar | Alta | QR firmado `SFIT1.<código>.<firma>` con la clave secreta del gimnasio; firma distinta → «Carnet no válido» |
| Seguridad | Pruebas de contraseña sin límite en el mostrador | Media | 5 fallos seguidos → espera de 30 segundos (`src/lib/intentos.ts`) |
| Seguridad | Contraseñas | Alta | Guardadas con sal y SHA-256; nadie las puede ver, solo cambiar |
| Roles | La recepción podía entrar a planes, informes y equipo | Media | Rutas protegidas por permiso (`Stack.Protected` + `puede()`), barra inferior según el rol |
| Roles | El socio veía datos del gimnasio | Alta | La cuenta de socio solo ve su carnet, asistencias y pagos (enlazada por código) |
| Reglas | Renovar antes perdía los días pagados | Alta | RP-01: la nueva membresía empieza el día siguiente al vencimiento actual |
| Reglas | Vencidos y congelados aparecían como inactivos | Media | RP-03: solo alertan membresías que permiten entrar |
| Reglas | Se podía insistir a un socio todos los días | Baja | RP-04: no se sugiere repetir antes de 7 días; se muestra cuántos faltan |
| Reglas | División entre cero en el indicador de un mes sin vencimientos | Media | RP-05: porcentaje vacío con mensaje «Sin vencimientos este mes» |
| Permisos | Sin cámara no había forma de registrar ingresos (web o permiso denegado) | Alta | Ingreso manual del código como alternativa real, con códigos de prueba en modo demo |
| UI | Emojis y `Alert.alert` del sistema | Media | Íconos vectoriales y diálogos propios (`useDialogos`) |
| UI | Pantallas solo para celular | Media | Tablet ≥ 768 px: contenido centrado y grillas de 2 columnas |
| UI | Sin tema oscuro | Media | Tema claro, oscuro y sistema con variables CSS; tamaño de letra ajustable |
| Rendimiento | `SQLiteProvider` se reiniciaba al cambiar de cuenta | Media | `onInit` estable con `useCallback` |
| Código | Hooks con `setState` síncrono en efectos | Baja | `useSocioDeCuenta` reescrito sin estados en cascada |
| Imágenes | Codex sin cupo hasta el 26/12 | Media | Imágenes provisionales con Pillow en las mismas rutas; prompts listos en `IMAGENES-CODEX.md` |

## Cumplimiento de documentos

| Documento | Ítem | Estado | Dónde |
|---|---|---|---|
| ROADMAP | Fase 1: completar la base (editar, borrar, migración limpia) | Hecho | `app/socio-form.tsx`, `app/socio/[id].tsx`, `src/db/index.ts` |
| ROADMAP | Fase 2: membresías y vencimientos, ingreso QR, inactividad | Hecho | HU-01 a HU-03 |
| ROADMAP | Fase 3: mensaje de recuperación e indicador | Hecho | HU-04 y HU-05 |
| ROADMAP | Fase 4: piloto, APK y release | Pendiente | Requiere teléfono real y clientes |
| ROADMAP | Riesgo «permiso denegado»: alternativa manual | Hecho | `src/components/escaner/Manual.tsx` |
| ROADMAP | Riesgo «se pierden los datos»: respaldo | Hecho | `app/respaldo.tsx`, `src/lib/respaldo.ts` |
| PROPUESTA/SPEC HU-01 | Veo quién vence en 7 días y quién ya venció | Hecho | `app/membresias-y-vencimientos.tsx` |
| PROPUESTA/SPEC RP-01 | Renovar antes extiende desde el vencimiento actual | Hecho y probado | `calcularRenovacion` · `membresias.test.ts` |
| PROPUESTA/SPEC HU-02 | Escaneo el carnet y se registra la asistencia con su estado | Hecho | `app/ingreso-qr.tsx`, `procesarLectura` |
| PROPUESTA/SPEC RP-02 | Dos lecturas en la misma hora cuentan una vez | Hecho y probado | `esLecturaRepetida` · `ingreso.test.ts` |
| PROPUESTA/SPEC HU-03 | Un socio que pasa el plazo aparece en inactivos | Hecho | `app/alerta-inactividad.tsx` |
| PROPUESTA/SPEC RP-03 | Plan vencido o congelado no alerta | Hecho y probado | `calcularInactivos` · `recuperacion.test.ts` |
| PROPUESTA/SPEC HU-04 | Escribir abre WhatsApp y anota el contacto | Hecho | `app/mensaje-recuperacion.tsx` |
| PROPUESTA/SPEC RP-04 | No repetir antes de siete días | Hecho y probado | `puedeContactar` · `recuperacion.test.ts` |
| PROPUESTA/SPEC HU-05 | Indicador con vencidos, renovados y porcentaje | Hecho | `app/indicador-renovacion.tsx` |
| PROPUESTA/SPEC RP-05 | Sin vencimientos no divide entre cero | Hecho y probado | `indicadorRenovacion` · `recuperacion.test.ts` |
| SPEC | Persistencia al cerrar y abrir | Hecho | SQLite local por gimnasio |
| SPEC | Validación de obligatorios sin guardar nada | Hecho | `validarSocio`, `validarPlan`, `validarCongelar` |
| SPEC | `tsc` y `npm test` sin errores | Hecho | 8 suites, 35 pruebas |
| SPEC | APK en teléfono limpio y modo avión | Pendiente | No se genera APK en esta etapa |
| PLAN/PLANNING | F1–F3 (datos, reglas, pantallas, estados vacíos) | Hecho | Ver tareas marcadas en `PLANNING.md` |
| PLAN/PLANNING | Verificaciones manuales en un teléfono | Pendiente | Se verificó en web (celular 412×915 y tablet 820×1180) |
| PLANNING | F4-T1 datos de ejemplo y guía de uso | Hecho | `src/db/demo.ts`, `docs/GUIA-DE-USO.md` |
| PLANNING | F4-T2 respaldo y restauración | Hecho | `app/respaldo.tsx` |
| PLANNING | F4-T7 íconos, nombre, textos y capturas | Hecho (imágenes provisionales) | `app.json`, `assets/images`, `docs/capturas` |
| BACKLOG | F1-T1…F3-T10 | Hecho salvo verificaciones en teléfono | Mismos archivos que PLANNING |
| BACKLOG | F4-T3…F4-T8 (APK, piloto, release) | Pendiente | Fuera de alcance de esta etapa |
| PANTALLAS | Mapa de navegación con las 5 pantallas de la propuesta | Hecho | `docs/PANTALLAS.md` actualizado |
| DATOS | Tablas socios, planes, membresías, asistencias, contactos, ajustes | Hecho, ampliado con pagos y congelamientos | `src/db/schema.ts` |
| PRUEBAS | Pruebas de reglas | Hecho | `src/lib/__tests__/` |
| PRUEBAS | Permisos denegados, 1.000 registros, actualización, Android real | Pendiente | Requieren teléfono |
| ESTADO | Siguiente: editar/borrar, planes, QR, inactividad, mensaje, indicador | Hecho | `docs/ESTADO.md` |

## Revisión final BRIEF7

Revisión en pantalla contra CrucePass (celular 412×915 y tablet 820×1180, claro y oscuro) con Carla (dueña) y Sofía
(socia).

| Hallazgo | Nivel | Arreglo |
|---|---|---|
| Al guardar un plan o un socio abierto directo (enlace o recarga) «Atrás» fallaba sin historial | Alto | `volver()` en `src/lib/navegacion.ts` con ruta de respaldo |
| La socia que ya renovó seguía viendo «Tu membresía vence pronto, renueva…» | Medio | Si hay un plan pagado que empieza después, dice «Ya renovaste: tu plan nuevo empieza el …» |
| Gráfico de renovación: las barras tenían degradados naranja y rosado que no coincidían con la leyenda | Medio | Degradado del mismo color de cada serie |
| Asistencia por hora: rayitas naranjas sueltas en la base por la serie vacía | Bajo | Con una sola serie la barra va centrada y sola |
| Avatares en violeta e índigo, fuera de la paleta roja de la marca | Bajo | Tonos naranja y piedra |

Acción real comprobada: renovación del plan de Sofía (S0003) con cobro de Bs 250 y su recibo. Permisos: la socia
que abre por URL socios, informes, planes, usuarios, la ficha de otro socio o respaldo vuelve a su inicio; en
Pagos solo ve los suyos. Sin errores de consola.
