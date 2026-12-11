# LearningML

Imágenes de LearningML, el entorno de inteligencia artificial de EchidnaML.

```
learningml/
  programas/            Programas de ejemplo con bloques de LearningML (programa-*.svg y .png)
    fuentes/            Los .sb3 de los que se generan
  bloques/              Bloques sueltos de LearningML (bloque-*.svg y .png)
    fuentes/            bloques-learningml.sb3, del que se generan
```

Los programas se generan igual que los de [EchidnaBlocks](../echidnablocks/README.md): desde los
`.sb3` de `programas/fuentes/`, con `scripts/exportar-programas.mjs` y EchidnaML 1.6.2, en SVG y PNG
a 2x, una imagen por hilo y, si hay varios, otra sin número con todos juntos. Los bloques sueltos llevan su nombre en un comentario de Scratch dentro
del `.sb3`, como los de la placa. Cómo regenerarlas está en el
[README general](../../README.md#programas-y-bloques-de-echidnaml).

## Programas

Todos son los ejemplos de EchidnaML (Archivo > Ejemplos). Necesitan el modelo entrenado en
LearningML para funcionar.

| Programa | Imágenes | Qué hace | Guía de inicio |
|---|---|---|---|
| Modelo de textos | [`programa-modelo-texto`](programas/programa-modelo-texto.svg) | Pregunta qué necesitas y, si entiende «Enciende» o «Apaga», enciende o apaga el LED RGB. | 3.1 Asistente virtual |
| Modelo de imágenes | [`-1`](programas/programa-modelo-imagen-1.svg), [`-2`](programas/programa-modelo-imagen-2.svg) | Al pulsar espacio, clasifica la imagen de la cámara y abre el cubo azul (servo D7) o el amarillo (servo D8) (1). Al empezar, activa el vídeo y coloca los servos (2). | 3.2 Clasificador de residuos |
| Modelo de números | [`-1`](programas/programa-modelo-numeros-1.svg), [`-2`](programas/programa-modelo-numeros-2.svg) | Clasifica la inclinación de la placa con el acelerómetro (1) y, mientras se pulsa SL, mueve el objeto a la derecha o a la izquierda (2). | 3.3 Mando de inclinación |

Cada imagen tiene su PNG al lado, con el mismo nombre.

## Bloques

Bloques de la extensión de LearningML, con los valores por defecto (`text` sale en inglés porque así
viene en EchidnaML). En la guía de inicio sustituyen a las capturas `Bloque_clasificar_*.png`.

| Bloque | Imagen |
|---|---|
| clasificar texto | [`bloque-clasificar-texto`](bloques/bloque-clasificar-texto.svg) |
| confianza para el texto | [`bloque-confianza-texto`](bloques/bloque-confianza-texto.svg) |
| clasificar imagen | [`bloque-clasificar-imagen`](bloques/bloque-clasificar-imagen.svg) |
| confianza para la imagen | [`bloque-confianza-imagen`](bloques/bloque-confianza-imagen.svg) |
| clasificar números | [`bloque-clasificar-numeros`](bloques/bloque-clasificar-numeros.svg) |
| confianza para los números | [`bloque-confianza-numeros`](bloques/bloque-confianza-numeros.svg) |
| imagen de vídeo | [`bloque-imagen-video`](bloques/bloque-imagen-video.svg) |
| activar vídeo | [`bloque-activar-video`](bloques/bloque-activar-video.svg) |
| disfraz actual | [`bloque-disfraz-actual`](bloques/bloque-disfraz-actual.svg) |
