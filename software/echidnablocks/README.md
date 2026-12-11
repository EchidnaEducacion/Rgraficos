# EchidnaBlocks

Imágenes de EchidnaBlocks, el entorno de programación por bloques de EchidnaML.

```
echidnablocks/
  programas/            Programas de ejemplo (programa-*.svg y .png)
    fuentes/            Los .sb3 de los que se generan
  bloques/              Bloques sueltos de la placa (bloque-*.svg y .png)
    fuentes/            bloques-placa.sb3, del que se generan
```

Los programas y bloques **no son capturas de pantalla**: se generan desde los `.sb3` de `fuentes/`
con `scripts/exportar-programas.mjs`, con EchidnaML 1.6.2. Cada imagen está en SVG y en PNG a 2x,
todas a la misma escala. Cómo se generan y cómo regenerarlas está en el
[README general](../../README.md#programas-y-bloques-de-echidnaml).

Cada **hilo** (cada bloque de inicio con sus bloques) es una imagen. Si un programa tiene varios
hilos se numeran en orden de lectura en el editor (de arriba abajo y de izquierda a derecha):
`-1`, `-2`…, y la imagen sin número tiene todos los hilos juntos, uno al lado de otro. Si tiene programas en varios objetos, se añade el nombre del objeto (`-escenario`,
`-objeto1`…).

En los bloques sueltos, cada bloque lleva en el `.sb3` un **comentario de Scratch con su nombre**
(`bloque-led`…), que es el que recibe su imagen. Para añadir un bloque: abrir
`bloques/fuentes/bloques-placa.sb3` en EchidnaML, arrastrar el bloque, ponerle el comentario con
el nombre, guardar y volver a generar las imágenes.

Los programas con bloques de LearningML están en [`../learningml/`](../learningml/README.md).

## Programas

Todos son los ejemplos de EchidnaML (Archivo > Ejemplos), salvo las dos versiones de la guía de
inicio (`-guia-inicio`), que solo usan el eje X. En el de Telesketch se ha quitado un
hilo suelto del escenario (un «por siempre» sin bloque de inicio que se había quedado olvidado). La última columna indica el proyecto de
la [guía de inicio](https://github.com/EchidnaEducacion/GuiaInicioEchidnaML) en el que aparecen.

| Programa | Imágenes | Qué hace | Guía de inicio |
|---|---|---|---|
| Hola mundo | [`programa-hola-mundo`](programas/programa-hola-mundo.svg) | Enciende y apaga el LED rojo cada segundo. | 2.1 Hola mundo |
| Semáforo | [`programa-semaforo`](programas/programa-semaforo.svg) | Enciende por turnos los LED verde, naranja y rojo. | 2.2 Semáforo |
| Fade | [`programa-fade`](programas/programa-fade.svg) | Sube y baja poco a poco el brillo del LED verde. | |
| Encender y apagar un LED | [`programa-encender-apagar-led`](programas/programa-encender-apagar-led.svg) | El pulsador SR enciende el LED rojo y el SL lo apaga. | 2.3 Interruptor de luz |
| Pulsador con memoria | [`programa-pulsador-memoria`](programas/programa-pulsador-memoria.svg) | Cada pulsación de SL cambia el LED rojo de encendido a apagado y al revés. | 2.3 Interruptor de luz |
| Pulsador y sonido | [`programa-pulsador-sonido`](programas/programa-pulsador-sonido.svg) | Suena el zumbador mientras se pulsa SL. | 2.4 Timbre |
| Sensor de luz | [`programa-sensor-luz`](programas/programa-sensor-luz.svg) | Enciende el LED verde cuando hay poca luz. | 2.5 Interruptor crepuscular |
| Piano MkMk | [`-1`](programas/programa-mkmk-piano-1.svg), [`-2`](programas/programa-mkmk-piano-2.svg) | Toca una nota al tocar la fruta conectada a A0 (1) o a A1 (2). | 2.6 Piano de frutas |
| Dice la temperatura | [`programa-dice-temperatura`](programas/programa-dice-temperatura.svg) | Al pulsar la tecla t, el echidna dice la temperatura. | 2.7 El echidna dice la temperatura |
| Termómetro RGB | [`programa-termometro-rgb`](programas/programa-termometro-rgb.svg) | El LED RGB se pone azul, verde o rojo según la temperatura. | 2.8 Termómetro de colores |
| RGB anidado | [`-1`](programas/programa-rgb-anidado-1.svg), [`-2`](programas/programa-rgb-anidado-2.svg) | Recorre todos los colores con bucles anidados (1) y los muestra en el LED RGB (2). | 2.8 Termómetro de colores |
| Vúmetro | [`programa-vumetro`](programas/programa-vumetro.svg) | Enciende más o menos LED según el sonido del micrófono. | 2.9 Vúmetro |
| Vúmetro con media | [`-1`](programas/programa-vumetro-media-sonido-1.svg), [`-2`](programas/programa-vumetro-media-sonido-2.svg) | Enciende los LED según la media del sonido (1), que se calcula con 10 lecturas del micrófono (2). | |
| Telesketch | [`-escenario`](programas/programa-telesketch-escenario.svg), [`-objeto1-1`](programas/programa-telesketch-objeto1-1.svg), [`-objeto1-2`](programas/programa-telesketch-objeto1-2.svg) | Dibuja con el joystick. Escenario: pone la cuadrícula. Objeto1: prepara el lápiz (1) y lo mueve con el joystick en los ejes X e Y (2). | 2.10 Telesketch (la guía usa `-guia-inicio`) |
| Telesketch (guía de inicio) | [`programa-telesketch-guia-inicio`](programas/programa-telesketch-guia-inicio.svg) | Baja el lápiz y lo mueve con el joystick solo en el eje X. | 2.10 Telesketch |
| Movemos el echidna | [`-1`](programas/programa-movemos-el-echidna-1.svg), [`-2`](programas/programa-movemos-el-echidna-2.svg) | Mueve el echidna inclinando la placa (acelerómetro X e Y) (1) y lo hace saltar al levantarla (eje Z) (2). | 2.11 Movemos el echidna (la guía usa `-guia-inicio`) |
| Movemos el echidna (guía de inicio) | [`programa-movemos-el-echidna-guia-inicio`](programas/programa-movemos-el-echidna-guia-inicio.svg) | Mueve el echidna inclinando la placa, solo en el eje X. | 2.11 Movemos el echidna |
| Servo con joystick | [`programa-servo-joystick`](programas/programa-servo-joystick.svg) | Gira el servo de D4 con el joystick. | |
| Servo de rotación continua | [`-1`](programas/programa-servo-continuo-1.svg), [`-2`](programas/programa-servo-continuo-2.svg) | Los pulsadores SR y SL eligen el sentido y la velocidad (1), que se aplican al servo de D4 (2). | |
| Sensor de infrarrojos: aparcamiento | [`-1`](programas/programa-sensor-ir-parking-1.svg), [`-2`](programas/programa-sensor-ir-parking-2.svg) | Lee el sensor de infrarrojos de A2 (1) y pita más deprisa cuanto más cerca está el obstáculo (2). | |
| Sensor de humedad | [`-1`](programas/programa-humedad-monitorizacion-1.svg), [`-2`](programas/programa-humedad-monitorizacion-2.svg) | Lee el sensor de humedad de A2 (1) y enciende el LED verde si la lectura pasa de 600 o el rojo si no (2). | |

Cada imagen tiene su PNG al lado, con el mismo nombre. Lo que falta está en
[PENDIENTE.md](../../PENDIENTE.md).

## Bloques

Bloques de la extensión de la placa, con los valores por defecto. En la guía de inicio
sustituyen a las capturas `Bloque_*.png`.

| Bloque | Imagen |
|---|---|
| encender LED rojo | [`bloque-led`](bloques/bloque-led.svg) |
| encender pin digital D4 | [`bloque-salida-digital`](bloques/bloque-salida-digital.svg) |
| LED RGB | [`bloque-led-rgb`](bloques/bloque-led-rgb.svg) |
| LED RGB con el naranja de Echidna (R 254, G 109, B 4) | [`bloque-led-rgb-naranja`](bloques/bloque-led-rgb-naranja.svg) |
| LED RGB en blanco (R 255, G 255, B 255) | [`bloque-led-rgb-blanco`](bloques/bloque-led-rgb-blanco.svg) |
| LED RGB apagado (R 0, G 0, B 0) | [`bloque-led-rgb-apagado`](bloques/bloque-led-rgb-apagado.svg) |
| brillo del LED verde | [`bloque-led-verde-brillo`](bloques/bloque-led-verde-brillo.svg) |
| encender zumbador | [`bloque-zumbador`](bloques/bloque-zumbador.svg) |
| servo al ángulo | [`bloque-servo`](bloques/bloque-servo.svg) |
| servo de rotación continua | [`bloque-servo-continuo`](bloques/bloque-servo-continuo.svg) |
| ¿botón pulsado? | [`bloque-pulsador`](bloques/bloque-pulsador.svg) |
| ¿MkMk activado? | [`bloque-mkmk`](bloques/bloque-mkmk.svg) |
| ¿entrada digital activada? | [`bloque-entrada-digital`](bloques/bloque-entrada-digital.svg) |
| leer entrada analógica | [`bloque-entrada-analogica`](bloques/bloque-entrada-analogica.svg) |
| leer entrada analógica A2 (sensores de infrarrojos y de humedad) | [`bloque-entrada-analogica-a2`](bloques/bloque-entrada-analogica-a2.svg) |
| leer sensor de luz | [`bloque-sensor-luz`](bloques/bloque-sensor-luz.svg) |
| leer temperatura | [`bloque-temperatura`](bloques/bloque-temperatura.svg) |
| leer micrófono | [`bloque-microfono`](bloques/bloque-microfono.svg) |
| leer joystick | [`bloque-joystick`](bloques/bloque-joystick.svg) |
| leer acelerómetro | [`bloque-acelerometro`](bloques/bloque-acelerometro.svg) |
