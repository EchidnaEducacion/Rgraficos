# Pendiente

Recursos gráficos que quedan por rehacer y subir a este repositorio. Los nombres siguen la
[convención del README](README.md#convención-de-nombres).

- [ ] **Imágenes 3D de la placa (SketchUp)**
  - Carpeta: `hardware/echidnablack2/`, prefijo `render-` (p. ej. `render-echidnablack2-perspectiva.png`)
  - [x] El archivo `.skp` en `hardware/echidnablack2/fuentes/`: `render-echidnablack2.skp`
  - [ ] Exportar los renders
- [ ] **Bloques de EchidnaBlocks**
  - Carpeta: `software/echidnablocks/bloques/`, prefijo `bloque-` (p. ej. `bloque-led-rgb.svg`),
    generados desde `bloques/fuentes/bloques-placa.sb3` (cada bloque lleva su nombre en un comentario)
  - [x] Los 16 bloques de la placa con sus valores por defecto
  - [ ] LED RGB con el naranja de Echidna (R 254, G 109, B 4), sin prisa: la guía
    (`Bloque_LED_RGB_naranja.png`) y la web (`led-rgb/bloque-led-rgb-naranja.png`) siguen con la
    captura PNG. Cuando exista, añadirlo a `sustituciones/guia-inicio.tsv` y `sustituciones/web.tsv`.
    Otras variantes (`_blanco`, `_apagado`) solo si alguien las usa
- [x] **Bloques de LearningML**
  - Carpeta: `software/learningml/bloques/`, prefijo `bloque-` (p. ej. `bloque-clasificar-texto.svg`),
    generados desde `bloques/fuentes/bloques-learningml.sb3` (los 9 bloques de la extensión)
- [x] **Logo de EchidnaML**
  - Carpeta: `logos/echidnaml/`: `logo-echidnaml.svg`, su versión PNG y el editable en `fuentes/`
- [ ] **Programas de ejemplo**
  - Carpeta: `software/echidnablocks/programas/`, prefijo `programa-` (p. ej. `programa-semaforo.svg`),
    generados desde los `.sb3` de `programas/fuentes/` (ver [README](README.md#programas-y-bloques-de-echidnaml)
    y la [lista de programas](software/echidnablocks/README.md))
  - [x] Script de exportación: `scripts/exportar-programas.mjs`
  - [x] Escala (1 unidad de bloque = 1 px), colores e iconos de EchidnaML 1.6.2 y letra Arial
  - [x] `programa-hola-mundo`
  - [x] Ejemplos de EchidnaML comunes al manual (18 programas, 27 imágenes)
  - [x] Variantes de la guía de inicio de Telesketch y Movemos el echidna, con el sufijo `-guia-inicio`
  - [x] Programas de LearningML en `software/learningml/programas/`: modelos de textos, imágenes y
    números (ver su [README](software/learningml/README.md))
  - Opcional: cambiar el icono del echidna (PNG de 267 px) por el SVG del repositorio, si hacen falta
    imágenes muy grandes (carteles) o archivos más ligeros
- [x] **Imagen de los 5 erizos**
  - Carpeta: `logos/echidna/`: `ilustracion-erizos.png` (solo existe en PNG, sin SVG ni editable)
- [x] **Componentes de Fritzing**
  - Carpeta: `hardware/fritzing/`, componentes `.fzpz` y prefijo `fritzing-` (p. ej. `fritzing-echidnablack2.svg`)
  - Traídas desde [Recursos](https://github.com/EchidnaEducacion/Recursos/tree/master/electronica/Fritzing), que ahora remite aquí

Cuando un bloque se complete, márcalo con `[x]`.
