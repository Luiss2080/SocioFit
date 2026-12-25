# Plan con la fórmula CrucePass — SocioFit

Misma calidad visual que CrucePass: login con cabecera ilustrada, nombre en dos colores, acceso rápido de prueba y redes con íconos reales; hojas blancas con curva decorativa; barra inferior con botón central; tema oscuro real y tamaño de letra; celular y tablet. Color de la app: rojo energía (#EF4444 / #B91C1C), rosa para peligro y celeste hielo para «congelada».

## Pantallas
| Ruta | Pantalla | Quién |
|---|---|---|
| `login`, `registro`, `bienvenida` | Acceso, crear gimnasio, bienvenida de 3 pasos | Sin sesión |
| `index` | Panel del gimnasio (KPIs, vencen, inactivos, accesos) / Inicio del socio | Todos |
| `socios`, `socio/[id]`, `socio-form` | Lista con filtros, ficha, alta y edición con foto | Equipo |
| `planes`, `plan-form` | Catálogo de planes | Dueño |
| `renovar/[id]`, `congelar/[id]` | Renovación con cobro y recibo; congelamiento | Equipo con permiso de cobro |
| `membresias-y-vencimientos` | HU-01 Vencimientos | Equipo |
| `ingreso-qr` | HU-02 Escáner con ingreso manual | Equipo |
| `carnet` | Carnet digital con QR firmado | Socio y equipo |
| `alerta-inactividad`, `mensaje-recuperacion` | HU-03 y HU-04 | Equipo |
| `indicador-renovacion`, `informes` | HU-05 e informes PDF/CSV | Dueño |
| `historial`, `pagos` | Asistencias y pagos | Todos (el socio ve los suyos) |
| `avisos`, `ajustes`, `preferencias`, `usuarios`, `respaldo`, `ayuda`, `reclamos`, `acerca` | Cuenta y soporte | Según rol |

## Barra inferior
- Equipo: Inicio · Socios · **Escanear** · Vencen · Cuenta.
- Socio: Inicio · Asistencias · **Carnet** · Pagos · Cuenta.
