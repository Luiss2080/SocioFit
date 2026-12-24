<div align="center">

<img src="docs/assets/logo.svg" alt="SocioFit" width="96" height="96"/>

# SocioFit

**Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[💡 Propuesta](#-propuesta) · [📱 Capturas](#-capturas) · [🚀 Características](#-características) · [📝 Cómo se usa](#-cómo-se-usa) · [🧰 Stack](#-stack) · [📂 Estructura](#-estructura) · [🔧 Configuración](#-configuración) · [🧪 Pruebas](#-pruebas) · [🤝 Contribuir](#-contribuir) · [📄 Licencia](#-licencia)

</div>

---

## 💡 Propuesta

Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.

**Para:** Gimnasios y academias · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 📱 Capturas

| Inicio | Formulario | Detalle |
|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="240" alt="Lista de registros de SocioFit"/> | <img src="docs/screenshots/nuevo.png" width="240" alt="Formulario para registrar socio"/> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un registro de SocioFit"/> |

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

## 🚀 Características

### Ya programado
- Lista y alta, pantalla de detalle y formularios: socios con asistencias, contactos y días sin asistir.
- Membresías con fecha de vencimiento.
- Base de datos local SQLite y validaciones con pruebas.

### Planificado
- [ ] Editar y borrar registros
- [ ] Ingreso con QR
- [ ] Alerta de inactividad
- [ ] Mensaje de recuperación
- [ ] Indicador de renovación

## 📝 Cómo se usa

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

## 🧰 Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

## 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (9 días)
3. Diferenciador (5 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 📂 Estructura

```
SocioFit/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## 🔧 Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/SocioFit.git
cd SocioFit
npm install
npx expo start
```

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
```

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
