# Recursos gráficos de Echidna

Repositorio central de los recursos gráficos del proyecto **Echidna**: logos, fotografías de las
placas, esquemas, capturas de EchidnaML (EchidnaBlocks y LearningML), portadas de proyectos y
material de difusión.

Las imágenes que se usan actualmente están repartidas y duplicadas entre varios repositorios:

- [manual](https://github.com/EchidnaEducacion/manual) — Manual de EchidnaBlack2 y EchidnaML
- [GuiaInicioEchidnaML](https://github.com/EchidnaEducacion/GuiaInicioEchidnaML) — Guía de inicio de EchidnaML
- [EchidnaEducacion.github.io](https://github.com/EchidnaEducacion/EchidnaEducacion.github.io) — Web

En este repositorio esas imágenes **se rehacen desde cero**: nuevas fotografías, capturas y
recortes, con más resolución y archivos editables originales. **No se copian aquí las imágenes
antiguas.** La excepción son los [componentes de Fritzing](hardware/fritzing/), que se han traído tal
cual desde el repositorio [Recursos](https://github.com/EchidnaEducacion/Recursos). Cuando una imagen nueva está lista, sustituye a la antigua en los repositorios que la
usan.

Aquí solo van las imágenes que se comparten entre repositorios. Las que usa un único recurso y
no se van a reutilizar se quedan en ese repositorio: por ejemplo, las ayudas de las diapositivas
de la guía de inicio (`AyudaHolaMundo`, `AyudaTimbre`), que se pasan directamente en SVG a
GuiaInicioEchidnaML.

Lo que falta por hacer está en [PENDIENTE.md](PENDIENTE.md).

## Estructura

```
logos/
  echidna/              Logo de Echidna (svg, png) y fuentes editables
  echidnaml/            Logo e iconos de EchidnaML
hardware/
  echidnablack2/        Fotos, lupas y esquemas de la placa y sus componentes
  complementos/         Servomotores, sensor de infrarrojos, sensor de humedad...
  placas-anteriores/    EchidnaBlack y EchidnaShield
  fritzing/             Componentes de Fritzing (.fzpz) de las placas y complementos
software/
  echidnaml/            Diagramas y capturas generales (puesta en marcha, descarga, conexión)
  echidnablocks/        Capturas del entorno, bloques y programas de ejemplo (ver su README)
    programas/          Programas de ejemplo generados desde los .sb3 de programas/fuentes/
    bloques/            Bloques sueltos generados desde bloques/fuentes/bloques-placa.sb3
  learningml/           Capturas de las fases, entrenamiento y prueba de modelos (ver su README)
    programas/          Programas con bloques de LearningML, igual que en echidnablocks/
    bloques/            Bloques sueltos de LearningML, desde bloques/fuentes/bloques-learningml.sb3
  arduino-ide/          Capturas del IDE de Arduino
proyectos/              Portadas y animaciones de proyectos y actividades
identidad/              Manual de identidad corporativa (PDF) y su editable
difusion/               Trípticos, carteles, imágenes para redes sociales, pegatinas
plantillas/             Plantillas de portadas y diapositivas
scripts/                Scripts para generar imágenes (programas de EchidnaML desde los .sb3)
```

Cada carpeta puede tener una subcarpeta `fuentes/` con los archivos editables
(`.ai`, `.svg` maestro, `.xcf`, `.kra`, `.fzz` de Fritzing, `.skp` de SketchUp...) a partir de los cuales se exportan
las imágenes de esa carpeta.

Los paquetes de InDesign (como `identidad/fuentes/`) son una excepción a la convención de nombres:
las carpetas `Links/` y `Document fonts/` conservan los nombres originales, porque el `.indd` las
busca por ese nombre.

## Convención de nombres

- Todo en **minúsculas** y en **kebab-case** (palabras separadas por guiones).
- **Sin tildes, eñes ni espacios**: `senal-sin-puente.png`, no `Señal sin puente.png`.
- En español.
- Patrón: `<tipo>-<sujeto>[-<variante>].<ext>`

| Prefijo | Uso | Ejemplo |
|---|---|---|
| `logo-` | Logotipos | `logo-echidna-izquierda.png` |
| `icono-` | Iconos | `icono-echidnablocks.png` |
| `ilustracion-` | Ilustraciones y mascotas | `ilustracion-erizos.png` |
| `foto-` | Fotografías | `foto-echidnablack2-cenital.jpg` |
| `render-` | Imágenes 3D generadas (SketchUp) | `render-echidnablack2-perspectiva.png` |
| `fritzing-` | Vista protoboard de un componente de Fritzing | `fritzing-echidnablack2.svg` |
| `lupa-` | Detalle ampliado de una zona de la placa | `lupa-leds.png` |
| `esquema-` | Esquemas eléctricos | `esquema-led-rgb.png` |
| `conexion-` | Cómo conectar un complemento | `conexion-servomotor.png` |
| `bloque-` | Un bloque de EchidnaBlocks | `bloque-led-verde.svg` |
| `programa-` | Programa de ejemplo completo | `programa-semaforo.svg` |
| `captura-` | Capturas de pantalla de software | `captura-entorno-learningml.png` |
| `diagrama-` | Diagramas explicativos | `diagrama-puesta-en-marcha.png` |
| `portada-` | Portadas de proyectos, diapositivas o entradas | `portada-hola-mundo.png` |
| `animacion-` | GIF animados | `animacion-semaforo.gif` |
| `triptico-`, `cartel-` | Material de difusión | `triptico-echidna.pdf` |
| `manual-` | Manuales en PDF (identidad corporativa...) | `manual-identidad-echidna.pdf` |

**Variantes** al final del nombre, solo cuando hagan falta:

- Color: `-negativo`, `-blanco`, `-naranja`
- Orientación: `-izquierda`, `-derecha`, `-horizontal`, `-vertical`
- Idioma: `-gl`, `-en` (sin sufijo = español)
- Placa: `-black2`, `-shield`, si el mismo sujeto existe en varias placas
- Recurso: `-guia-inicio`, si un programa es distinto en la guía de inicio y en los ejemplos de
  EchidnaML (`programa-telesketch.svg` es el de EchidnaML; `programa-telesketch-guia-inicio.svg`, el de la guía)

**No** incluir fechas, `final`, `v2`, `nuevo`... en el nombre: el historial lo lleva git.

Los componentes de Fritzing (`.fzpz`) se nombran solo con el sujeto, sin prefijo:
`echidnablack2.fzpz`. Los proyectos de Fritzing (`.fzz`) siguen yendo a `fuentes/`.

Ejemplos de renombrado:

| Antes | Después |
|---|---|
| `Lupa_Ledes.png` | `lupa-leds.png` |
| `Bloque_LEDRGB_NaranajaEchidna.png` | `bloque-led-rgb-naranja.png` |
| `Ejempo_temperatura.png` | `programa-temperatura.png` |
| `Entorno_LearningML.png` | `captura-entorno-learningml.png` |
| `Logo_Echidna_Final.svg` | `logo-echidna.svg` |

## Criterios de calidad

- **Formatos**
  - SVG para logos, iconos y diagramas vectoriales.
  - SVG, con su PNG a 2x, para los programas y bloques de EchidnaML: se generan desde los `.sb3`
    (ver [Programas y bloques de EchidnaML](#programas-y-bloques-de-echidnaml)).
  - PNG para capturas de pantalla y esquemas (fondo transparente cuando tenga sentido).
  - JPG para fotografías.
  - GIF solo para animaciones cortas.
- **Resolución**: las fotos con lado largo de al menos 2000 px; las capturas, a ser posible,
  a doble densidad (2x).
- **Originales**: guardar siempre aquí la versión de mayor calidad. La optimización para web
  (redimensionar, convertir a WebP...) se hace en el repositorio que la usa.
- **Fuentes editables**: si la imagen se ha creado con un programa de diseño, subir el archivo
  original a la carpeta `fuentes/` correspondiente.
- **Fotos de móvil**: eliminar los metadatos EXIF (ubicación, modelo del teléfono) antes de subirlas,
  por ejemplo con `exiftool -all= foto.jpg`.

### Recortes y encuadre

- Encuadre ajustado al sujeto, con un margen pequeño y uniforme.
- Fondo transparente (PNG) o neutro y homogéneo en las fotos de placas y componentes.
- Misma orientación, iluminación y escala en las series de imágenes (por ejemplo, todas las lupas).
- Capturas de pantalla sin barras del sistema, pestañas ni cursor, con la ventana siempre al mismo tamaño.
- Mismo encuadre para imágenes equivalentes en distintas placas o idiomas.

## Programas y bloques de EchidnaML

Los programas (`programa-`) y bloques (`bloque-`) de EchidnaBlocks y LearningML **no son
capturas de pantalla**: se generan desde los `.sb3` con `scripts/exportar-programas.mjs`. El
script abre el editor de bloques de EchidnaML instalado en un Chrome sin pantalla, carga cada
`.sb3` y exporta cada programa como SVG independiente y como PNG a 2x.

- Los programas van en una carpeta `programas/` y sus `.sb3` en `programas/fuentes/`, con el nombre
  de la imagen: `software/echidnablocks/programas/fuentes/programa-hola-mundo.sb3` genera
  `software/echidnablocks/programas/programa-hola-mundo.svg` y `.png`. Los que usan bloques de
  LearningML, en `software/learningml/programas/`. La lista de programas está en el
  [README de echidnablocks](software/echidnablocks/README.md).
- **Escala**: todos a la misma, 1 unidad de bloque = 1 px. Si en algún sitio se necesitan más
  grandes, se amplían allí (el SVG no pierde calidad) y en la misma proporción para todos, para que
  el texto de los bloques tenga siempre el mismo tamaño. El PNG aguanta hasta el doble; para más,
  se regenera con `--escala 3`.
- **Colores e iconos**: los de la versión de EchidnaML instalada. Si cambian en una versión nueva,
  basta con regenerar las imágenes.
- **Letra**: Arial, la que se ve en los bloques en Windows y en Linux con las fuentes de Microsoft
  (EchidnaML usa la de Scratch: `"Helvetica Neue", Helvetica, sans-serif`). Se convierte en trazos,
  así que el SVG se ve igual en cualquier sitio sin tener la fuente.
- **SVG independiente**: estilos como atributos, iconos incrustados, fondo transparente y margen de
  8 px. El icono del echidna es un PNG de 267 px, como en la extensión de EchidnaML: se ve bien hasta
  unas 8 veces su tamaño.
- **Una imagen por hilo** (cada bloque de inicio con sus bloques). Si un objeto tiene varios hilos,
  se numeran en orden de lectura en el editor (de arriba abajo y de izquierda a derecha): `-1`,
  `-2`…, y además se genera una imagen con todos los hilos juntos, uno al lado de otro y alineados
  arriba, sin número (`programa-mkmk-piano.svg`). Si hay programas en varios objetos, se añade el
  nombre del objeto: `-escenario`, `-objeto1`…
- **Nombre desde un comentario**: si el bloque de arriba de un hilo tiene un comentario de Scratch
  con solo un nombre (`bloque-led`, `programa-…`), la imagen se llama así. Es lo que se usa para
  los bloques sueltos, que están en `software/echidnablocks/bloques/fuentes/bloques-placa.sb3` y
  `software/learningml/bloques/fuentes/bloques-learningml.sb3`.

### Cómo regenerar las imágenes

Hace falta EchidnaML instalado (por defecto en `/opt/EchidnaML`; si no, indicar el `app.asar` con
`--asar` o `ECHIDNAML_ASAR`) y la fuente Arial (`sudo apt install ttf-mscorefonts-installer`). La
primera vez:

```bash
cd scripts
npm install
npx @puppeteer/browsers install chrome-headless-shell@stable --path ~/.cache/puppeteer
```

Después, desde `scripts/`:

```bash
node exportar-programas.mjs                                                               # todos
node exportar-programas.mjs ../software/echidnablocks/programas/fuentes/programa-semaforo.sb3  # solo uno
node exportar-programas.mjs --forzar-png                                                  # rehace también los PNG
```

Un PNG solo se vuelve a renderizar si su SVG ha cambiado (o con `--forzar-png`). Se renderiza en un
navegador aparte, sin el editor abierto, porque en el mismo algunos PNG salían con unos píxeles
distintos.

El editor se extrae del `app.asar` a una carpeta temporal (`/tmp/rgraficos-echidnaml-<versión>`),
fuera del repositorio. En Ubuntu 24.04 y derivadas, AppArmor no deja arrancar el sandbox de
`chrome-headless-shell`: el script usa el sandbox de Chromium o Chrome del sistema si está instalado
(o el que indique `CHROME_DEVEL_SANDBOX`). Otro Chrome se puede indicar con `CHROME_PATH`.

Antes de confirmar las imágenes regeneradas, revisar con `git diff --stat` que solo cambian las
esperadas: con la misma versión de EchidnaML el resultado es idéntico.

## Sustitución en otros repositorios

Cuando una imagen nueva está lista, se copia al repositorio que la usa **reemplazando la antigua**.
Si más adelante se mejora una imagen, se actualiza primero aquí y después se vuelve a copiar.
Conviene sustituir por series (por ejemplo, todas las lupas a la vez).

**Web** (EchidnaEducacion.github.io): ya usa los nombres nuevos y cada imagen está junto al
`index.md` de su página. Basta con copiar la imagen nueva encima de la antigua; Astro se encarga de
optimizarla.

**Manual y guía de inicio**: las imágenes están en `docs/assets/images/` con los nombres antiguos,
así que además hay que actualizar las referencias. Ejemplo con `Lupa_Ledes.png` → `lupa-leds.png`:

```bash
# 1. Buscar dónde se usa la imagen antigua
grep -rln "Lupa_Ledes.png" docs/

# 2. Copiar la imagen nueva desde Rgraficos
cp ../Rgraficos/hardware/echidnablack2/lupa-leds.png docs/assets/images/

# 3. Actualizar las referencias en los .md encontrados
grep -rl "Lupa_Ledes.png" docs/ | xargs sed -i 's/Lupa_Ledes\.png/lupa-leds.png/g'

# 4. Comprobar que ya no se usa y borrar la antigua
grep -rn "Lupa_Ledes.png" docs/ || git rm docs/assets/images/Lupa_Ledes.png
```

Después, revisar el resultado en local (`zensical serve`), sobre todo el tamaño (`width=`,
`.img-lupa`), porque la imagen nueva puede tener otras proporciones. En el mensaje del commit,
indicar qué imagen se sustituye, por ejemplo:
`Sustituye Lupa_Ledes.png por lupa-leds.png de Rgraficos`.

## Cómo contribuir

1. Coloca la imagen en la carpeta temática que corresponda.
2. Nómbrala siguiendo la convención anterior.
3. Si existe, añade el archivo editable en `fuentes/`.
4. Si sustituye a una imagen existente, indica en el mensaje del commit cuál reemplaza
   (repositorio y ruta antigua), para poder hacer después la sustitución.

## Licencia

Los recursos de este repositorio se distribuyen bajo la licencia
[Creative Commons Atribución-CompartirIgual 4.0 (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/deed.es).
