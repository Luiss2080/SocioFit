# Imágenes para generar con Codex — SocioFit

> **Estado (25/12/2026): definitivas, dibujadas.** Codex no tuvo disponible su herramienta de imágenes, así que las 30
> imágenes de `assets/images/` (marca, cabeceras, curva, bienvenida, ilustraciones, vacíos y planes) se dibujaron como
> ilustraciones vectoriales SVG planas con volumen (degradados, sombras y brillos) en la paleta roja de la marca, sin
> texto ni marcas, y se convirtieron a PNG en la misma ruta y medida. El favicon sale del ícono. Ninguna es de Codex;
> si más adelante se quiere la versión fotográfica 3D, basta con correr los prompts de abajo y reemplazar los PNG.

> Objetivo: que SocioFit tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos, y un catálogo propio (tipos de plan).

## Cómo usar este archivo

1. Cada prompt se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el tamaño indicado y se redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/`. Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes del commit (un commit por imagen: «Imagen: <nombre>»).
5. Las pantallas piden las imágenes al catálogo central `src/ui/imagenes.ts`; ninguna hace `require` suelto.

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en ropa, máquinas, pesas,
botellas, carteles ni pantallas: todo es genérico con superficies lisas de color), sin rostros realistas
identificables, sin marcas de agua. Los códigos QR que aparezcan son patrones genéricos de cuadritos que no se pueden
leer. El verde no debe ser el color dominante. Alta definición, bordes limpios.
```

## 2. Concepto visual

Un **gimnasio de barrio moderno en Santa Cruz de la Sierra**: recepción con mostrador y un teléfono que lee el
**carnet digital con QR** del socio, al fondo sala de máquinas con pesas, bicicletas y ventanales con palmeras y luz
cálida de tarde. Personas pequeñas, de espaldas o de perfil, sin rostros, con ropa deportiva lisa. El símbolo de la
app es una **mancuerna roja cruzada sobre un carnet con QR y un check**.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#EF4444` | Rojo principal: mancuernas, carnet, brillos |
| `secundario` | `#B91C1C` | Rojo profundo: sombras, inicio del degradado |
| `claro` | `#FCA5A5` | Brillos y reflejos |
| `suave` | `#FEE2E2` | Cielo claro, fondos suaves |
| `oscuro` | `#450A0A` | Rojo noche: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F1F5F9` | Color al que se funden las curvas inferiores |
| acento cálido | `#FBBF24` | Solo en luces y destellos |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Equivalente en SocioFit |
|---|---|
| `logo.png` (bus 3D con arco verde) | `marca/icon.png`: mancuerna sobre carnet QR con check, arco rojo noche |
| `cabecera_login.png` | `cabeceras/cabecera-login.png`: recepción del gimnasio con la sala detrás |
| `pie_login.png` | `cabeceras/pie-login.png`: ola rojo noche con siluetas de máquinas |
| `cabecera_estudiante.png` | `cabeceras/cabecera-inicio.png`: socio mostrando el carnet en el teléfono |
| Ola en la esquina de las tarjetas | `decor/card-curve.png` (ola roja) |
| Ilustraciones de bienvenida y vacíos | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | `planes/*` (mensual, trimestral, por clases, anual) |

Las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` los pone el código.

## 5. Marca

### 5.1 `marca/icon.png` — 1024×1024, opaco
```
Ícono de aplicación móvil para "SocioFit", una app de membresías de gimnasio con carnet QR que funciona sin internet.
Estilo ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android. Cuadrado con esquinas
muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano, una mancuerna roja #EF4444 brillante cruzada
en diagonal delante de un carnet blanco redondeado que muestra un código QR genérico; en la esquina inferior derecha
un círculo con un check blanco grueso. Fondo: degradado diagonal de rojo profundo #B91C1C a rojo #EF4444 con un
brillo suave arriba. Un arco grueso rojo noche #450A0A con filo brillante #FCA5A5 recorre el borde inferior izquierdo
y sube por la derecha. Se tiene que entender a 48 px.
```

### 5.2 `marca/adaptive-icon.png` — 1024×1024, transparente
```
El mismo símbolo del ícono de SocioFit (mancuerna roja #EF4444 cruzada delante de un carnet blanco con QR genérico y
un check), 3D brillante. Fondo totalmente transparente (canal alfa), sin cuadrado ni escena. El símbolo ocupa como
máximo el 60% central del lienzo.
```

### 5.3 `marca/splash.png` — 1024×1536, opaco
```
Pantalla de carga vertical para "SocioFit". Degradado vertical de rojo profundo #B91C1C (abajo) a rojo #EF4444
(arriba) con ondas curvas sutiles y un brillo claro al centro. En el centro, el ícono de la app (cuadrado redondeado
con mancuerna y carnet QR con check) con halo #FEE2E2. En el tercio inferior, siluetas muy tenues de máquinas de
gimnasio y palmeras en un rojo más oscuro, y una línea curva fina rojo noche #450A0A de lado a lado.
```

## 6. Cabeceras y decoración

### 6.1 `cabeceras/cabecera-login.png` — 1536×977, opaco
```
Escena horizontal de la recepción de un gimnasio moderno de Santa Cruz de la Sierra, ilustración 3D semirrealista
cálida. La escena ocupa la mitad derecha: mostrador claro con un teléfono en un soporte que lee el carnet con QR
genérico de un socio (de espaldas, ropa deportiva roja lisa), detrás la sala con mancuernas, bicicletas y ventanales
con palmeras y luz de tarde. La mitad izquierda queda libre y muy clara (#FEE2E2 a blanco) para poner el nombre.
La parte inferior se funde a #F1F5F9.
```

### 6.2 `cabeceras/pie-login.png` — 1536×466, opaco
```
Franja horizontal decorativa: una ola ancha rojo noche #450A0A que sube desde abajo con un filo brillante #EF4444,
sobre ella siluetas muy tenues de máquinas de gimnasio, pesas y palmeras en rojo un poco más claro. Arriba, fondo
#F1F5F9 liso que se funde con la ola. Minimalista.
```

### 6.3 `cabeceras/cabecera-inicio.png` — 1536×685, opaco
```
Escena horizontal para la cabecera del inicio: a la derecha, una socia de perfil con ropa deportiva roja lisa muestra
en su teléfono un carnet con QR genérico ante un lector en la puerta del gimnasio; al fondo, sala de pesas desenfocada
con luz cálida. El tercio izquierdo es un degradado rojo profundo #B91C1C liso para el saludo. Borde inferior con una
curva suave. Ilustración 3D semirrealista.
```

### 6.4 `decor/card-curve.png` — 600×300, transparente
```
Ola decorativa para la esquina inferior derecha de una tarjeta: dos curvas superpuestas en rojo #EF4444 y rojo claro
#FCA5A5 con brillo suave, saliendo desde la esquina inferior derecha. Fondo transparente.
```

## 7. Bienvenida (3 pasos) — 800×500, transparente

Estilo común: `Ilustración 3D semirrealista suave sobre fondo transparente, paleta roja (#EF4444, #B91C1C, #FCA5A5) con acentos dorados #FBBF24, objetos centrados con sombra suave.`

- `bienvenida/bienvenida-socios.png`: `Ficha de socio con foto genérica de silueta, un calendario con la fecha de vencimiento marcada en rojo y una tarjeta de plan con una mancuerna.`
- `bienvenida/bienvenida-escanear.png`: `Teléfono con marco de escáner leyendo un carnet digital con QR genérico, un rayo de luz roja y un check grande.`
- `bienvenida/bienvenida-recuperar.png`: `Globo de mensaje de chat genérico (sin logo) saliendo de un teléfono hacia una zapatilla deportiva y una mancuerna, con una flecha circular de regreso.`

## 8. Ilustraciones — 600×600, transparente

- `ilustraciones/sin-camara.png`: `Cámara de teléfono tachada con un teclado numérico al lado (ingreso manual del código).`
- `ilustraciones/respaldo.png`: `Caja fuerte abierta con una carpeta de fichas de socios y una flecha circular.`
- `ilustraciones/renovacion.png`: `Gráfico de barras rojo con una flecha que sube y un carnet renovado con check.`
- `ilustraciones/congelar.png`: `Carnet de socio dentro de un cubo de hielo azul claro con un reloj de arena pequeño.`
- `ilustraciones/carnet.png`: `Carnet digital vertical del gimnasio con una foto de silueta, franja roja y un QR genérico grande.`
- `ilustraciones/pago.png`: `Billetes y monedas genéricos (sin símbolos de moneda) con un recibo y un check rojo.`

## 9. Estados vacíos — 600×600, transparente

Estilo común: `Objeto único, ilustración 3D suave en rojo #EF4444 y gris claro, fondo transparente, tono amable.`

- `vacios/vacio-socios.png`: `Banco de pesas vacío con una toalla doblada.`
- `vacios/vacio-vencimientos.png`: `Calendario de pared con todas las casillas en blanco y un check.`
- `vacios/vacio-inactivos.png`: `Zapatillas deportivas ordenadas con un corazón pequeño encima (todos vienen).`
- `vacios/vacio-asistencias.png`: `Torniquete de ingreso con una lucecita roja apagada.`
- `vacios/vacio-pagos.png`: `Alcancía roja con una moneda genérica entrando.`
- `vacios/vacio-avisos.png`: `Campana de notificación dormida con una pequeña luna.`
- `vacios/vacio-ayuda.png`: `Silbato de entrenador con un globo de pregunta genérico (sin signo de texto).`
- `vacios/vacio-busqueda.png`: `Lupa sobre una mancuerna pequeña.`
- `vacios/vacio-usuarios.png`: `Tres credenciales de personal colgadas, en blanco.`

## 10. Catálogo de planes — 512×512, transparente

- `planes/mensual.png`: `Una mancuerna roja con una hoja de calendario de un mes.`
- `planes/trimestral.png`: `Tres hojas de calendario apiladas con una pesa rusa roja.`
- `planes/clases.png`: `Esterilla de yoga enrollada roja con una tarjeta de cupones perforada.`
- `planes/anual.png`: `Trofeo dorado con una cinta roja y una mancuerna pequeña.`

## Lista de control

- [x] Sin texto, letras ni números; sin marcas.
- [x] Transparencia real donde se pidió (sin cuadriculado ni fondo blanco).
- [x] Tamaño final exacto y menos de 500 KB.
- [x] Esquinas negras redondeadas del ícono rellenadas con el color de fondo.
