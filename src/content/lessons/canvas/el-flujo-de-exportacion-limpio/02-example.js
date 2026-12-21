// pipeline-iconos.mjs
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { optimize } from 'svgo';
import config from './svgo.config.js';

const ENTRADA = 'diseno/iconos';
const SALIDA  = 'src/iconos';

// 1. Normalizar colores a tokens
const PALETA = {
  '#1e1e1e': 'currentColor',
  '#0d6efd': 'var(--ico-acento, #0d6efd)',
  '#6c757d': 'var(--ico-suave, #6c757d)',
};

function normalizarColores(svg) {
  let out = svg;
  for (const [hex, token] of Object.entries(PALETA)) {
    out = out.replace(new RegExp(hex, 'gi'), token);
  }
  return out;
}

// 2. Quitar el fill none del elemento raiz, que bloquea la herencia
function limpiarRaiz(svg) {
  return svg.replace(/(<svg\b[^>]*?)\sfill="none"/i, '$1');
}

// 3. Verificar el contrato
function verificarContrato(svg, nombre) {
  const errores = [];
  const vb = svg.match(/viewBox="([^"]+)"/)?.[1];
  if (!vb) errores.push('sin viewBox');
  else {
    const [, , w, h] = vb.split(/[\s,]+/).map(Number);
    if (w !== h) errores.push(`rejilla no cuadrada ${w}x${h}`);
  }
  if (/<filter\b/.test(svg))    errores.push('contiene un filter');
  if (/<style\b/.test(svg))     errores.push('contiene un bloque style');
  if (/#[0-9a-f]{3,8}\b/i.test(svg)) errores.push('color literal sin mapear');
  if (errores.length) throw new Error(`${nombre}: ${errores.join('; ')}`);
}

await mkdir(SALIDA, { recursive: true });
const ficheros = (await readdir(ENTRADA)).filter(f => f.endsWith('.svg'));

for (const f of ficheros) {
  const bruto = await readFile(join(ENTRADA, f), 'utf8');
  const nombre = basename(f, '.svg');

  // 4. Optimizar primero: elimina el ruido antes de verificar
  const { data } = optimize(bruto, { ...config, path: f });

  // 5. Normalizar despues: los colores ya estan en forma canonica
  const listo = limpiarRaiz(normalizarColores(data));

  // 6. Verificar al final, sobre lo que se va a publicar
  verificarContrato(listo, nombre);

  await writeFile(join(SALIDA, f), listo);
}
console.log(`${ficheros.length} iconos procesados`);
