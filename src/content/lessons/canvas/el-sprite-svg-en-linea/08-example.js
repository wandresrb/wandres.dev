// build-sprite.mjs
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

const DIR = 'src/iconos';
const SALIDA = 'src/sprite.html';

const ficheros = (await readdir(DIR)).filter(f => f.endsWith('.svg'));

const simbolos = await Promise.all(ficheros.map(async f => {
  const bruto = await readFile(join(DIR, f), 'utf8');
  const viewBox = bruto.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24';
  const cuerpo = bruto
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .trim();
  const id = 'i-' + basename(f, '.svg');
  return `  <symbol id="${id}" viewBox="${viewBox}">${cuerpo}</symbol>`;
}));

await writeFile(SALIDA,
  `<svg class="sprite" aria-hidden="true">\n${simbolos.join('\n')}\n</svg>\n`);
console.log(`${simbolos.length} simbolos en ${SALIDA}`);
