<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de SocioFit" />
  <h1>SocioFit</h1>
  <p><b>Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/SocioFit" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**SocioFit** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** Gimnasios y academias · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 🎬 Vista rápida

<table>
  <tr>
    <td align="center" valign="top" width="25%"><a href="docs/capturas/celular/02-inicio.png"><img src="docs/capturas/celular/02-inicio.png" width="100%" alt="Panel del gimnasio" /></a><br /><sub>Inicio</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/capturas/celular/03-socios.png"><img src="docs/capturas/celular/03-socios.png" width="100%" alt="Lista de socios con filtros" /></a><br /><sub>Socios</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/capturas/celular/05-ingreso-qr.png"><img src="docs/capturas/celular/05-ingreso-qr.png" width="100%" alt="Ingreso con QR o código" /></a><br /><sub>Ingreso</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/capturas/celular/11-carnet-id-3.png"><img src="docs/capturas/celular/11-carnet-id-3.png" width="100%" alt="Carnet digital con QR" /></a><br /><sub>Carnet</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="25%"><a href="docs/capturas/celular/06-membresias-y-vencimientos.png"><img src="docs/capturas/celular/06-membresias-y-vencimientos.png" width="100%" alt="Vencimientos" /></a><br /><sub>Vencimientos</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/capturas/celular/07-alerta-inactividad.png"><img src="docs/capturas/celular/07-alerta-inactividad.png" width="100%" alt="Socios inactivos" /></a><br /><sub>Inactivos</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/capturas/celular/08-indicador-renovacion.png"><img src="docs/capturas/celular/08-indicador-renovacion.png" width="100%" alt="Indicador de renovación" /></a><br /><sub>Renovación</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/capturas/oscuro/02-inicio.png"><img src="docs/capturas/oscuro/02-inicio.png" width="100%" alt="Inicio en tema oscuro" /></a><br /><sub>Tema oscuro</sub></td>
  </tr>
</table>

Más capturas (tablet y cuenta de socio) en [docs/capturas](docs/capturas).

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

Flujo principal:

```text
Inicio (lista) → Registrar → Detalle → agregar datos y ver el resumen
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Lista y alta, pantalla de detalle y formularios | Socios con asistencias, contactos y días sin asistir |
| Membresías con fecha de vencimiento | Programado |
| Base de datos local SQLite y validaciones con pruebas | Programado |

### 📝 Cómo se usa

1. En **Inicio**, toca **Registrar socio** y completa el formulario.
2. Toca un registro de la lista para volver a abrirlo; al guardar uno nuevo se abre solo.
3. En el detalle se ve **días sin asistir** y se agregan: asistencias, contactos.

### Datos que registra

**Socio**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre del socio | Texto | Sí |
| Teléfono | Texto | No |
| Plan | Texto | Sí |
| Precio (Bs) | Número mayor que cero | Sí |
| Duración en días | Número mayor que cero | Sí |

**Asistencias**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Fecha (AAAA-MM-DD) | Fecha | Usa la de hoy si se deja vacío |

**Contactos**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Resultado del contacto | Texto | Sí |

### Reglas que aplica la app

- El vencimiento se calcula sumando la duración del plan a la fecha de registro.
- No se registra una asistencia posterior al vencimiento.
- «Días sin asistir» cuenta desde la última asistencia; muestra 0 si el socio nunca asistió.
- Los datos se guardan solo en el dispositivo: no hay cuentas, servidor ni copia de seguridad.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
SocioFit/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/SocioFit.git
   cd SocioFit
   npm install
   ```
2. Levanta la app (web en http://localhost:8100, o `npx expo start` para Expo Go).
   ```bash
   npm run web
   ```
   Cuentas de prueba en [CREDENCIALES.md](docs/CREDENCIALES.md).
3. Escanea el código QR con Expo Go, o abre un emulador desde la misma terminal.

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
```

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local. No hay servidor ni sincronización.
- Cada persona entra con usuario y contraseña (guardada con sal y hash); los roles limitan lo que ve cada uno.
- El QR del carnet va firmado con una clave del gimnasio: una copia modificada se rechaza.
- Respaldo y restauración en un archivo desde Cuenta → Respaldo de datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- APK y prueba en un teléfono Android real: hasta ahora se verificó en la versión web (celular y tablet).
- Piloto con gimnasios reales.
- Imágenes definitivas: las actuales son provisionales (ver [IMAGENES-CODEX.md](docs/IMAGENES-CODEX.md)).

### 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (9 días)
3. Diferenciador (5 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven</sub>
</div>
