#!/usr/bin/env node
/**
 * Exporta los programas de EchidnaML (.sb3) como SVG independientes y PNG a 2x.
 *
 * Uso (desde scripts/):
 *   npm install
 *   npx @puppeteer/browsers install chrome-headless-shell@stable --path ~/.cache/puppeteer
 *   node exportar-programas.mjs [archivo.sb3 ...]
 *
 * Sin argumentos exporta todos los .sb3 de software/{echidnablocks,learningml}/
 * {programas,bloques}/fuentes/. Cada hilo (bloque superior) se guarda en la carpeta
 * padre de fuentes/ con el nombre del .sb3: fuentes/programa-hola-mundo.sb3 →
 * programa-hola-mundo.svg y programa-hola-mundo.png. Si hay programas en varios
 * objetos se añade el del objeto (-escenario, -objeto1…) y si un objeto tiene varios
 * hilos se numeran en orden de lectura (-1, -2…) y se genera además una imagen con
 * todos juntos, sin número. Si el bloque de arriba de un hilo
 * tiene un comentario de Scratch con solo un nombre (bloque-led, programa-…), la
 * imagen se llama así: es lo que se usa para los bloques sueltos.
 *
 * Cómo funciona:
 *  1. Extrae el app.asar de EchidnaML instalado a una carpeta temporal (fuera del
 *     repositorio) y sirve lml-services/ en local, igual que main/startWebServer.js.
 *  2. Abre scratch/index.html en Chrome sin pantalla y carga el .sb3 con
 *     Archivo > Cargar desde tu ordenador.
 *  3. Selecciona el escenario y cada objeto y copia cada hilo a un SVG propio:
 *     estilos calculados escritos como atributos, iconos incrustados como data URI,
 *     texto convertido en trazos con la fuente de --fuente, fondo transparente,
 *     margen uniforme y escala fija (1 unidad de bloque = 1 px).
 *  4. Renderiza ese SVG (ya sin el editor) a PNG a 2x. Si el SVG no ha cambiado y ya
 *     tiene PNG, no lo vuelve a renderizar (--forzar-png para rehacerlos todos).
 *
 * Variables de entorno:
 *   ECHIDNAML_ASAR       Ruta al app.asar (por defecto /opt/EchidnaML/resources/app.asar).
 *   CHROME_PATH          Ejecutable de Chrome (por defecto, el chrome-headless-shell más
 *                        reciente de ~/.cache/puppeteer).
 *   CHROME_DEVEL_SANDBOX Sandbox SUID de Chrome. En Ubuntu 24.04 AppArmor impide el sandbox
 *                        de chrome-headless-shell; si no está definida y existe el de
 *                        Chromium del sistema, se usa ese.
 */

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import * as asar from '@electron/asar';
import { Browser, getInstalledBrowsers } from '@puppeteer/browsers';
import JSZip from 'jszip';
import opentype from 'opentype.js';
import puppeteer from 'puppeteer-core';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CARPETAS_FUENTES = ['echidnablocks', 'learningml'].flatMap((s) =>
  ['programas', 'bloques'].map((t) => `software/${s}/${t}/fuentes`));

// Un comentario de Scratch con solo esto, pegado al bloque de arriba de un hilo, da nombre a su imagen.
const NOMBRE_EN_COMENTARIO = /^(bloque|programa)-[a-z0-9]+(-[a-z0-9]+)*$/;

/** Nombres que dan los comentarios: id del bloque de arriba → nombre de la imagen. */
async function nombresDeComentarios(sb3) {
  const zip = await JSZip.loadAsync(fs.readFileSync(sb3));
  const proyecto = JSON.parse(await zip.file('project.json').async('string'));
  const nombres = new Map();
  for (const objeto of proyecto.targets) {
    for (const comentario of Object.values(objeto.comments ?? {})) {
      const texto = comentario.text?.trim();
      if (comentario.blockId && NOMBRE_EN_COMENTARIO.test(texto)) nombres.set(comentario.blockId, texto);
    }
  }
  const repetidos = [...nombres.values()].filter((n, i, todos) => todos.indexOf(n) !== i);
  if (repetidos.length) throw new Error(`${path.basename(sb3)}: nombres repetidos en los comentarios: ${repetidos.join(', ')}`);
  return nombres;
}

const { values: opciones, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    // Fuente con la que se maquetan los bloques y se convierte el texto en trazos.
    // EchidnaML no trae fuente para los bloques: usa la de scratch-blocks
    // ("Helvetica Neue", Helvetica, sans-serif), que en Windows y en Linux con las
    // fuentes de Microsoft (ttf-mscorefonts-installer) acaba siendo Arial.
    // Liberation Sans tiene las mismas medidas, por si no está Arial.
    fuente: { type: 'string', default: 'Arial' },
    margen: { type: 'string', default: '8' }, // en unidades de bloque (= px del SVG)
    escala: { type: 'string', default: '2' }, // densidad del PNG
    asar: { type: 'string', default: process.env.ECHIDNAML_ASAR || '/opt/EchidnaML/resources/app.asar' },
    // Renderiza otra vez los PNG aunque su SVG no haya cambiado.
    'forzar-png': { type: 'boolean', default: false },
  },
});
const MARGEN = Number(opciones.margen);
const ESCALA_PNG = Number(opciones.escala);

// ---------------------------------------------------------------- preparación

function leerFuente(archivo) {
  const b = fs.readFileSync(archivo);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}

function archivoDeFuente(familia) {
  const archivo = execFileSync('fc-match', ['-f', '%{file}', `${familia}:style=Regular`], { encoding: 'utf8' });
  const real = leerFuente(archivo).getEnglishName('fontFamily');
  if (real !== familia) throw new Error(`No está instalada la fuente «${familia}» (fc-match devuelve ${archivo})`);
  return archivo;
}

function extraerEditor(rutaAsar) {
  const pkg = JSON.parse(asar.extractFile(rutaAsar, 'package.json').toString());
  const destino = path.join(os.tmpdir(), `rgraficos-echidnaml-${pkg.version}`);
  const listo = path.join(destino, '.extraido');
  if (!fs.existsSync(listo)) {
    console.log(`Extrayendo ${rutaAsar} (EchidnaML ${pkg.version}) en ${destino}…`);
    fs.rmSync(destino, { recursive: true, force: true });
    asar.extractAll(rutaAsar, destino);
    fs.writeFileSync(listo, '');
  }
  return { raiz: path.join(destino, 'lml-services'), version: pkg.version };
}

const TIPOS = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm', '.ttf': 'font/ttf',
};

function servir(raiz, extras) {
  const servidor = http.createServer((pet, res) => {
    const ruta = decodeURIComponent(new URL(pet.url, 'http://localhost').pathname);
    let archivo = extras[ruta] ?? path.join(raiz, path.normalize(ruta));
    if (!archivo.startsWith(raiz) && !Object.values(extras).includes(archivo)) {
      res.writeHead(403);
      return res.end();
    }
    if (fs.existsSync(archivo) && fs.statSync(archivo).isDirectory()) archivo = path.join(archivo, 'index.html');
    if (!fs.existsSync(archivo)) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { 'content-type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
    fs.createReadStream(archivo).pipe(res);
  });
  return new Promise((ok) => servidor.listen(0, '127.0.0.1', () => ok(servidor)));
}

async function rutaDeChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const instalados = await getInstalledBrowsers({ cacheDir: path.join(os.homedir(), '.cache', 'puppeteer') });
  const shell = instalados
    .filter((b) => b.browser === Browser.CHROMEHEADLESSSHELL)
    .sort((a, b) => b.buildId.localeCompare(a.buildId, undefined, { numeric: true }))[0];
  if (!shell) {
    throw new Error('Falta chrome-headless-shell: npx @puppeteer/browsers install chrome-headless-shell@stable --path ~/.cache/puppeteer');
  }
  return shell.executablePath;
}

function prepararSandbox() {
  if (process.env.CHROME_DEVEL_SANDBOX) return;
  for (const s of ['/usr/lib/chromium/chrome-sandbox', '/opt/google/chrome/chrome-sandbox']) {
    if (fs.existsSync(s)) {
      process.env.CHROME_DEVEL_SANDBOX = s;
      return;
    }
  }
}

function listarSb3() {
  if (positionals.length) return positionals.map((p) => path.resolve(p));
  return CARPETAS_FUENTES.flatMap((c) => {
    const dir = path.join(REPO, c);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter((f) => f.endsWith('.sb3')).sort().map((f) => path.join(dir, f));
  });
}

// ---------------------------------------------------------------- en el editor

const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));

// Lienzo de bloques del área de programación (la paleta tiene otro, dentro de .blocklyFlyout).
const LIENZO_PRINCIPAL = 'svg.blocklySvg > g.blocklyWorkspace > g.blocklyBlockCanvas';

const idsDelLienzo = (pagina) =>
  pagina.evaluate((L) => [...document.querySelector(L).children].map((g) => g.getAttribute('data-id')).join(','), LIENZO_PRINCIPAL);

/** Nombres del escenario y de los objetos, en el orden de la lista de objetos. */
async function listarObjetos(pagina) {
  const objetos = await pagina.$$eval('[class*=sprite-selector-item_sprite-name]', (es) => es.map((e) => e.textContent));
  return ['Escenario', ...objetos];
}

/** Selecciona el escenario o un objeto y espera a que el área de bloques muestre sus programas. */
async function seleccionarObjeto(pagina, nombre) {
  const antes = await idsDelLienzo(pagina);
  const elemento = nombre === 'Escenario'
    ? await pagina.$('[class*=stage-selector_stage-selector_]')
    : await pagina.$(`xpath/.//*[contains(@class,"sprite-selector-item_sprite-name")][.=${JSON.stringify(nombre)}]`);
  if (!elemento) throw new Error(`No se encuentra el objeto «${nombre}»`);
  await elemento.click();
  // Esperar a que cambie el área de bloques (o un momento, si ya estaba seleccionado o
  // tiene los mismos bloques) y a que se quede quieta.
  let anterior = antes;
  let quietos = 0;
  for (let i = 0; i < 40 && quietos < 3; i++) {
    await pausa(150);
    const ids = await idsDelLienzo(pagina);
    quietos = ids === anterior && (ids !== antes || i >= 6) ? quietos + 1 : 0;
    anterior = ids;
  }
}

const enKebab = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function cargarSb3(pagina, sb3) {
  const archivo = await pagina.waitForSelector('xpath/.//span[normalize-space()="Archivo"]');
  const caja = await archivo.boundingBox();
  await pagina.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2);
  const cargar = await pagina.waitForSelector(
    'xpath/.//*[contains(@class,"menu_menu-item")][normalize-space()="Cargar desde tu ordenador"]',
  );
  const [selector] = await Promise.all([pagina.waitForFileChooser(), cargar.evaluate((e) => e.click())]);
  await selector.accept([sb3]);
  // Esperar a que el título pase a ser el nombre del archivo y los bloques dejen de cambiar
  // (el objeto seleccionado al abrir puede no tener bloques: entonces, un poco más).
  const titulo = path.basename(sb3, '.sb3');
  let anterior = -1;
  for (let i = 0; i < 50; i++) {
    await pausa(300);
    const [bloques, actual] = await pagina.evaluate((L) => [
      document.querySelectorAll(`${L} [data-id]`).length,
      document.querySelector('[class*=project-title-input]')?.value,
    ], LIENZO_PRINCIPAL);
    if (actual === titulo && bloques === anterior && (bloques > 0 || i >= 6)) return;
    anterior = bloques;
  }
  throw new Error(`No se cargó ${sb3}`);
}

/**
 * Se ejecuta en la página: devuelve un SVG por programa, con los estilos ya
 * escritos como atributos y el texto como lista de glifos con su posición.
 */
function copiarProgramas(margen, LIENZO) {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const XLINK = 'http://www.w3.org/1999/xlink';
  // Propiedades que se copian como atributos, con su valor por defecto (que se omite).
  const PROPIEDADES = {
    fill: 'rgb(0, 0, 0)', 'fill-opacity': '1', 'fill-rule': 'nonzero', stroke: 'none',
    'stroke-width': '1px', 'stroke-opacity': '1', 'stroke-linecap': 'butt',
    'stroke-linejoin': 'miter', 'stroke-dasharray': 'none', opacity: '1',
  };
  const lienzo = document.querySelector(LIENZO);
  const programas = [];

  // Distancia de la línea base a la parte superior de la caja de un carácter,
  // medida con un texto de prueba con la misma letra y la línea base normal.
  const ascensos = new Map();
  const ascenso = (estilo) => {
    const clave = `${estilo.fontFamily}|${estilo.fontSize}|${estilo.fontWeight}`;
    if (!ascensos.has(clave)) {
      const prueba = document.createElementNS(SVGNS, 'text');
      prueba.setAttribute('y', '100');
      prueba.style.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
      prueba.textContent = 'x';
      lienzo.append(prueba);
      ascensos.set(clave, 100 - prueba.getExtentOfChar(0).y);
      prueba.remove();
    }
    return ascensos.get(clave);
  };

  for (const original of lienzo.children) {
    if (!original.matches('g[data-id]')) continue;
    const copia = original.cloneNode(true);
    copia.removeAttribute('transform');
    const textos = [];

    // Recorre original y copia a la vez para leer los estilos calculados.
    const recorrer = (o, c) => {
      const estilo = getComputedStyle(o);
      if (estilo.display === 'none' || estilo.visibility === 'hidden') {
        c.remove();
        return;
      }
      if (o instanceof SVGTextElement) {
        const matriz = o.parentNode.getCTM().inverse().multiply(o.getCTM());
        const glifos = [];
        const cadena = o.textContent;
        for (let i = 0; i < o.getNumberOfChars(); i++) {
          if (!cadena[i].trim()) continue;
          // getStartPositionOfChar no incluye el desplazamiento de dominant-baseline
          // («middle» en los bloques): la línea base se saca de la caja del carácter.
          const p = o.getStartPositionOfChar(i);
          const caja = o.getExtentOfChar(i);
          glifos.push({ c: cadena[i], x: p.x, y: caja.y + ascenso(estilo) });
        }
        textos.push({
          id: textos.length, glifos, tamano: parseFloat(estilo.fontSize), relleno: estilo.fill,
          opacidad: estilo.fillOpacity, matriz: [matriz.a, matriz.b, matriz.c, matriz.d, matriz.e, matriz.f],
        });
        const marca = document.createElementNS(SVGNS, 'g');
        marca.setAttribute('data-texto', String(textos.length - 1));
        c.replaceWith(marca);
        return;
      }
      if (!(o instanceof SVGGElement || o instanceof SVGImageElement)) {
        for (const [p, porDefecto] of Object.entries(PROPIEDADES)) {
          const v = estilo.getPropertyValue(p);
          if (v && v !== porDefecto) c.setAttribute(p, v);
          else c.removeAttribute(p);
        }
        if (!c.hasAttribute('stroke')) c.removeAttribute('stroke-width');
      } else if (estilo.opacity !== '1') {
        c.setAttribute('opacity', estilo.opacity);
      }
      for (const a of [...c.attributes]) {
        if (a.name === 'class' || a.name === 'style' || a.name.startsWith('data-')) c.removeAttribute(a.name);
      }
      if (o instanceof SVGImageElement) {
        const href = (o.getAttributeNS(XLINK, 'href') || o.getAttribute('href') || '').trim();
        c.removeAttribute('href');
        c.setAttributeNS(XLINK, 'xlink:href', new URL(href, location.href).href);
      }
      recorrerHijos(o, c);
    };
    // Los hijos de la copia cambian al recorrer: emparejarlos antes.
    const recorrerHijos = (o, c) => {
      const hijos = [...c.children];
      [...o.children].forEach((h, i) => recorrer(h, hijos[i]));
    };
    recorrerHijos(original, copia);

    const caja = original.getBBox();
    const x = caja.x - margen;
    const y = caja.y - margen;
    const ancho = caja.width + 2 * margen;
    const alto = caja.height + 2 * margen;
    const posicion = original.transform.baseVal.consolidate()?.matrix ?? { e: 0, f: 0 };
    programas.push({
      id: original.getAttribute('data-id'),
      x: posicion.e,
      y: posicion.f,
      textos,
      caja: [x, y, ancho, alto],
      contenido: copia.innerHTML,
    });
  }
  // Orden de lectura: por filas de arriba abajo (hilos con menos de 50 de diferencia de
  // altura cuentan como la misma fila) y, dentro de cada fila, de izquierda a derecha.
  programas.sort((a, b) => a.y - b.y);
  const filas = [];
  for (const p of programas) {
    const fila = filas.at(-1);
    if (fila && p.y - fila[0].y < 50) fila.push(p);
    else filas.push([p]);
  }
  return filas.flatMap((fila) => fila.sort((a, b) => a.x - b.x));
}

// ---------------------------------------------------------------- composición

const redondear = (n) => Math.round(n * 100) / 100;

// Path.toPathData() de opentype.js 2.0 a veces junta dos números («17.590 17.59»):
// se serializa aquí, separando siempre las coordenadas.
function datosDeTrazado(trazo) {
  const n = (v) => String(redondear(v));
  return trazo.commands.map((c) => {
    switch (c.type) {
      case 'M': case 'L': return `${c.type}${n(c.x)} ${n(c.y)}`;
      case 'Q': return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
      case 'C': return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
      case 'Z': return 'Z';
      default: throw new Error(`Orden de trazado desconocida: ${c.type}`);
    }
  }).join('');
}

function glifosATrazo(fuente, texto) {
  const [a, b, c, d, e, f] = texto.matriz;
  const partes = texto.glifos.map((g) => datosDeTrazado(fuente.getPath(g.c, g.x, g.y, texto.tamano, { kerning: false })));
  const transformacion = a === 1 && b === 0 && c === 0 && d === 1
    ? (redondear(e) || redondear(f) ? ` transform="translate(${redondear(e)},${redondear(f)})"` : '')
    : ` transform="matrix(${[a, b, c, d, e, f].map(redondear).join(',')})"`;
  const opacidad = texto.opacidad !== '1' ? ` fill-opacity="${texto.opacidad}"` : '';
  return `<path fill="${texto.relleno}"${opacidad}${transformacion} d="${partes.join('')}"/>`;
}

async function incrustarImagenes(svg, cache) {
  const enlaces = [...new Set([...svg.matchAll(/xlink:href="(http[^"]+)"/g)].map((m) => m[1]))];
  for (const url of enlaces) {
    if (!cache.has(url)) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`No se pudo leer ${url}`);
      const tipo = res.headers.get('content-type') || 'application/octet-stream';
      cache.set(url, `data:${tipo};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`);
    }
    svg = svg.split(`xlink:href="${url}"`).join(`xlink:href="${cache.get(url)}"`);
  }
  return svg;
}

function contenidoDe(programa, fuente) {
  let contenido = programa.contenido;
  for (const t of programa.textos) {
    contenido = contenido.replace(new RegExp(`<g data-texto="${t.id}"(?:/>|></g>)`), glifosATrazo(fuente, t));
  }
  // Grupos vacíos que deja el editor (p. ej., el ancla del comentario de un bloque).
  for (let antes = ''; antes !== contenido;) {
    antes = contenido;
    contenido = contenido.replace(/<g(?: [^>]*)?(?:\/>|><\/g>)/g, '');
  }
  contenido = contenido
    .replace(/rgb\((\d+), (\d+), (\d+)\)/g, (_, r, g, b) => '#' + [r, g, b].map((n) => Number(n).toString(16).padStart(2, '0')).join(''))
    .replace(/="(-?[\d.]+)px"/g, '="$1"')
    .replace(/ transform="translate\(([^)]*)\) ?"/g, ' transform="translate($1)"');
  return contenido;
}

const envolver = ([x, y, ancho, alto], contenido) =>
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ' +
  `width="${ancho}" height="${alto}" viewBox="${x} ${y} ${ancho} ${alto}">\n${contenido}\n</svg>\n`;

/** Un hilo en su propio SVG. */
const componerSvg = (programa, fuente) => envolver(programa.caja.map(redondear), contenidoDe(programa, fuente));

// Espacio extra entre hilos en la imagen conjunta (se suma a los márgenes de cada uno).
const SEPARACION = 16;

/** Todos los hilos de un objeto en un SVG: uno al lado de otro, en orden de lectura y alineados arriba. */
function componerConjunto(programas, fuente) {
  let x = 0;
  const partes = programas.map((p) => {
    const [px, py, ancho] = p.caja;
    const parte = `<g transform="translate(${redondear(x - px)},${redondear(-py)})">${contenidoDe(p, fuente)}</g>`;
    x += ancho + SEPARACION;
    return parte;
  });
  const alto = Math.max(...programas.map((p) => p.caja[3]));
  return envolver([0, 0, redondear(x - SEPARACION), redondear(alto)], partes.join('\n'));
}

async function capturarPng(navegador, svg) {
  const pagina = await navegador.newPage();
  const [, , ancho, alto] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  await pagina.setViewport({ width: Math.ceil(ancho), height: Math.ceil(alto), deviceScaleFactor: ESCALA_PNG });
  await pagina.setContent(
    '<style>html,body{margin:0;background:transparent}img{display:block}</style>' +
      `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`,
  );
  await pagina.evaluate(() => document.querySelector('img').decode());
  const png = await pagina.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: ancho, height: alto } });
  await pagina.close();
  return Buffer.from(png);
}

/** Se renderiza hasta que dos capturas seguidas coinciden, por si alguna sale incompleta. */
async function svgAPng(navegador, svg, png) {
  let anterior = await capturarPng(navegador, svg);
  for (let intento = 0; intento < 5; intento++) {
    const actual = await capturarPng(navegador, svg);
    if (actual.equals(anterior)) {
      fs.writeFileSync(png, actual);
      return;
    }
    anterior = actual;
  }
  throw new Error(`El PNG de ${path.basename(png)} sale distinto en cada captura`);
}

// ---------------------------------------------------------------- principal

async function main() {
  const archivos = listarSb3();
  if (!archivos.length) throw new Error('No hay .sb3 que exportar');

  const archivoFuente = archivoDeFuente(opciones.fuente);
  const fuente = leerFuente(archivoFuente);
  const { raiz, version } = extraerEditor(opciones.asar);
  const servidor = await servir(raiz, { '/__rgraficos/fuente.ttf': archivoFuente });
  const base = `http://127.0.0.1:${servidor.address().port}`;

  prepararSandbox();
  const lanzar = async () => puppeteer.launch({
    executablePath: await rutaDeChrome(),
    headless: 'shell',
    // El escenario de Scratch necesita WebGL: en Chrome sin pantalla, por software.
    args: ['--lang=es', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const navegador = await lanzar();
  // Los PNG se renderizan en otro navegador, sin el editor abierto: en el mismo, algunos
  // salían con unos píxeles distintos según lo que se hubiera cargado antes.
  const navegadorPng = await lanzar();
  const cache = new Map();
  try {
    for (const sb3 of archivos) {
      const pagina = await navegador.newPage();
      await pagina.setViewport({ width: 1400, height: 900 });
      // La fuente se fija antes de que el editor mida los textos de los bloques.
      await pagina.evaluateOnNewDocument(() => {
        document.addEventListener('DOMContentLoaded', () => {
          const s = document.createElement('style');
          s.textContent = '@font-face{font-family:RgraficosBloques;src:url(/__rgraficos/fuente.ttf)}' +
            '.blocklyText,.blocklyHtmlInput{font-family:RgraficosBloques!important}';
          document.head.append(s);
        });
      });
      await pagina.goto(`${base}/scratch/index.html`, { waitUntil: 'networkidle0', timeout: 120000 });
      await pagina.evaluate(() => document.fonts.load('16px RgraficosBloques'));
      await cargarSb3(pagina, sb3);

      // Programas de cada objeto (y del escenario) que tenga alguno.
      const porObjeto = [];
      for (const objeto of await listarObjetos(pagina)) {
        await seleccionarObjeto(pagina, objeto);
        const programas = await pagina.evaluate(copiarProgramas, MARGEN, LIENZO_PRINCIPAL);
        if (programas.length) porObjeto.push({ objeto, programas });
      }
      const nombre = path.basename(sb3, '.sb3');
      const salida = path.dirname(path.dirname(sb3));
      const comentarios = await nombresDeComentarios(sb3);
      const guardar = async (svgSinIconos, base) => {
        const svg = await incrustarImagenes(svgSinIconos, cache);
        const [rutaSvg, rutaPng] = ['svg', 'png'].map((e) => path.join(salida, `${base}.${e}`));
        // El PNG sale del SVG: si el SVG es el mismo y ya tiene PNG, se deja como está.
        const igual = fs.existsSync(rutaPng) && fs.existsSync(rutaSvg) && fs.readFileSync(rutaSvg, 'utf8') === svg;
        fs.writeFileSync(rutaSvg, svg);
        if (!igual || opciones['forzar-png']) await svgAPng(navegadorPng, svg, rutaPng);
        console.log(`✓ ${path.relative(REPO, path.join(salida, base))}.svg y .png${igual ? ' (sin cambios)' : ''} (EchidnaML ${version})`);
      };
      // Una imagen por hilo. Si el bloque de arriba tiene un comentario con el nombre
      // (bloque-led…), se usa ese; si no, el del .sb3 con -<objeto> si hay programas en
      // varios objetos y -1, -2… si un objeto tiene varios hilos (en orden de lectura).
      for (const { objeto, programas } of porObjeto) {
        for (const [i, programa] of programas.entries()) {
          const base = comentarios.get(programa.id) ?? [
            nombre,
            porObjeto.length > 1 ? enKebab(objeto) : null,
            programas.length > 1 ? String(i + 1) : null,
          ].filter(Boolean).join('-');
          await guardar(componerSvg(programa, fuente), base);
        }
        // Si el objeto tiene varios hilos sin nombre propio, también una imagen con todos juntos,
        // sin número: programa-rgb-anidado.svg (y programa-rgb-anidado-1.svg, -2.svg).
        const sinNombre = programas.filter((p) => !comentarios.has(p.id));
        if (sinNombre.length > 1) {
          const base = [nombre, porObjeto.length > 1 ? enKebab(objeto) : null].filter(Boolean).join('-');
          await guardar(componerConjunto(sinNombre, fuente), base);
        }
      }
      await pagina.close();
    }
  } finally {
    await navegador.close();
    await navegadorPng.close();
    servidor.close();
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
