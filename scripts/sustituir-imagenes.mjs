#!/usr/bin/env node
/**
 * Sustituye imágenes antiguas por las de Rgraficos en otro repositorio, según una tabla de
 * sustituciones/ (imagen antigua → imagen de Rgraficos).
 *
 * Uso (desde scripts/):
 *   node sustituir-imagenes.mjs ../sustituciones/guia-inicio.tsv ../../GuiaInicioEchidnaML [--prueba]
 *
 * La imagen antigua puede ser un nombre (todas sus copias, referencias …/assets/images/nombre)
 * o una ruta en el repositorio (solo esa imagen y los .md de su carpeta).
 *
 * Para cada fila con una sola imagen nueva:
 *  1. Copia la imagen de Rgraficos a cada carpeta del repositorio donde está la antigua
 *     (en la guía, docs/assets/images/ y slides/assets/images/).
 *  2. Cambia las referencias en los .md: …/assets/images/Antigua.png → …/assets/images/nueva.svg.
 *  3. Borra la imagen antigua si ya no la nombra ningún archivo del repositorio.
 *
 * Solo cambia y tiene en cuenta archivos confirmados en git; los demás (notas de trabajo…)
 * solo se avisan. No hace commits: los cambios quedan sin confirmar en el otro repositorio, para revisarlos
 * allí (web, PDF, diapositivas) antes de confirmarlos. Las filas con varias imágenes nuevas
 * (cambia la maquetación) o sin imagen nueva solo se listan. Con --prueba no cambia nada.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const REPO_RGRAFICOS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Carpetas generadas o de dependencias que no se tocan ni se usan para buscar referencias.
const IGNORAR = new Set(['.git', 'node_modules', 'site', 'site-slides', 'dist', '.venv', '.astro']);
const TEXTO = /\.(md|html|css|toml|ya?ml|json|js|mjs|py|astro)$/;

const { values: opciones, positionals } = parseArgs({
  allowPositionals: true,
  options: { prueba: { type: 'boolean', default: false } },
});
if (positionals.length !== 2) {
  console.error('Uso: node sustituir-imagenes.mjs <tabla.tsv> <repositorio> [--prueba]');
  process.exit(1);
}
const [tabla, repo] = positionals.map((p) => path.resolve(p));

function leerTabla(archivo) {
  return fs.readFileSync(archivo, 'utf8').split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .slice(1) // cabecera
    .map((l) => {
      const [antigua, nueva = '', nota = ''] = l.split('\t');
      return { antigua, nuevas: nueva.split(' + ').map((n) => n.trim()).filter(Boolean), nota };
    });
}

function recorrer(dir, lista = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORAR.has(e.name)) continue;
    const ruta = path.join(dir, e.name);
    if (e.isDirectory()) recorrer(ruta, lista);
    else lista.push(ruta);
  }
  return lista;
}

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rel = (p) => path.relative(repo, p);

const filas = leerTabla(tabla);
let archivos = recorrer(repo);
// Solo se cambian y se tienen en cuenta los archivos confirmados en git: los que no lo están
// (notas de trabajo…) no impiden borrar una imagen, solo se avisan.
const confirmados = new Set(execFileSync('git', ['-C', repo, 'ls-files', '-z'], { encoding: 'utf8' })
  .split('\0').filter(Boolean).map((f) => path.join(repo, f)));
const leer = (lista) => new Map(lista.filter((f) => TEXTO.test(f)).map((f) => [f, fs.readFileSync(f, 'utf8')]));
const textos = leer(archivos.filter((f) => confirmados.has(f)));
const sinConfirmar = leer(archivos.filter((f) => !confirmados.has(f)));
const aMano = [];
const cambiados = new Set();

for (const { antigua, nuevas, nota } of filas) {
  // Con ruta (web/…/leds/bloque-led.png) solo cuenta esa imagen, y sus referencias son las de
  // los archivos de su carpeta (./bloque-led.png) o las que nombran carpeta/imagen desde otra.
  // Sin ruta (Bloque_LED.png), todas las copias con ese nombre y sus referencias assets/images/.
  const conRuta = antigua.includes('/');
  const nombre = path.basename(antigua);
  const copias = conRuta
    ? archivos.filter((f) => f === path.join(repo, antigua))
    : archivos.filter((f) => path.basename(f) === nombre);
  const carpeta = conRuta ? path.join(repo, path.dirname(antigua)) : null;
  const aqui = (f) => !conRuta || path.dirname(f) === carpeta;
  const nombrada = (t, f) => aqui(f)
    ? new RegExp(`(?<![\\w.-])${escapar(nombre)}(?![\\w.-])`).test(t)
    : t.includes(`${path.basename(carpeta)}/${nombre}`);
  const usos = [...textos].filter(([f, t]) => nombrada(t, f)).map(([f]) => f);
  if (nuevas.length !== 1) {
    aMano.push({ antigua, nuevas, nota, usos });
    continue;
  }
  const origen = path.join(REPO_RGRAFICOS, nuevas[0]);
  const nueva = path.basename(origen);
  if (!fs.existsSync(origen)) throw new Error(`No existe ${nuevas[0]}`);
  if (!copias.length) {
    console.log(`· ${antigua}: no está en el repositorio`);
    continue;
  }
  // Sin ruta, solo se cambian referencias que apuntan a una carpeta assets/images/ (las de las
  // páginas); con ruta, las de los .md de su carpeta.
  const patron = conRuta
    ? new RegExp(`((?:^|[(\\s"'])(?:\\./)?)${escapar(nombre)}(?![\\w.-])`, 'gm')
    : new RegExp(`(assets/images/)${escapar(nombre)}(?![\\w.-])`, 'g');
  let n = 0;
  for (const f of usos) {
    if (!f.endsWith('.md')) continue;
    const t = textos.get(f);
    const nuevo = aqui(f)
      ? t.replace(patron, (_, antes) => (n++, `${antes}${nueva}`))
      : t.replaceAll(`${path.basename(carpeta)}/${nombre}`, () => (n++, `${path.basename(carpeta)}/${nueva}`));
    if (nuevo !== t) {
      textos.set(f, nuevo);
      cambiados.add(f);
    }
  }
  for (const copia of copias) {
    const destino = path.join(path.dirname(copia), nueva);
    if (!opciones.prueba) fs.copyFileSync(origen, destino);
  }
  const restantes = [...textos].filter(([f, t]) => nombrada(t, f)).map(([f]) => rel(f));
  if (restantes.length) {
    console.log(`⚠ ${antigua} → ${nueva}: ${n} referencias cambiadas, pero sigue nombrada en ${restantes.join(', ')}; no se borra`);
  } else {
    if (!opciones.prueba) copias.forEach((c) => fs.rmSync(c));
    archivos = archivos.filter((f) => !copias.includes(f));
    console.log(`✓ ${antigua} → ${nueva}: ${n} referencias, en ${copias.map((c) => rel(path.dirname(c))).join(' y ')}`);
  }
  if (nota) console.log(`    nota: ${nota}`);
  const enNotas = [...sinConfirmar].filter(([f, t]) => nombrada(t, f)).map(([f]) => rel(f));
  if (enNotas.length) console.log(`    también la nombran (sin confirmar, no se tocan): ${enNotas.join(', ')}`);
}

if (!opciones.prueba) for (const f of cambiados) fs.writeFileSync(f, textos.get(f));

if (aMano.length) {
  console.log('\nA mano (varias imágenes nuevas o sin imagen en Rgraficos):');
  for (const { antigua, nuevas, nota, usos } of aMano) {
    console.log(`- ${antigua} → ${nuevas.length ? nuevas.map((n) => path.basename(n)).join(' + ') : '(falta)'}`);
    if (nota) console.log(`    nota: ${nota}`);
    for (const u of usos) console.log(`    en ${rel(u)}`);
  }
}
console.log(opciones.prueba ? '\n(prueba: no se ha cambiado nada)' : `\n${cambiados.size} archivos cambiados. Revisa con git status y git diff en ${repo}.`);
