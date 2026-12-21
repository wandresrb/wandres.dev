#!/usr/bin/env node
// Precomprime la salida del build en Brotli y gzip al maximo nivel.
import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { brotliCompress, gzip, constants } from 'node:zlib';
import { promisify } from 'node:util';

const brotli = promisify(brotliCompress);
const gz = promisify(gzip);

const COMPRIMIBLES = new Set([
  '.js', '.mjs', '.css', '.html', '.json', '.svg',
  '.xml', '.txt', '.map', '.wasm', '.ttf', '.otf',
]);

const MINIMO = 256;   // por debajo no compensa

async function* ficheros(dir) {
  for (const entrada of await readdir(dir, { withFileTypes: true })) {
    const ruta = join(dir, entrada.name);
    if (entrada.isDirectory()) yield* ficheros(ruta);
    else yield ruta;
  }
}

let ahorro = 0;

for await (const ruta of ficheros(process.argv[2] ?? 'dist')) {
  if (!COMPRIMIBLES.has(extname(ruta))) continue;

  const datos = await readFile(ruta);
  if (datos.length < MINIMO) continue;

  const [br, gzipado] = await Promise.all([
    brotli(datos, {
      params: {
        [constants.BROTLI_PARAM_QUALITY]: 11,
        [constants.BROTLI_PARAM_SIZE_HINT]: datos.length,
      },
    }),
    gz(datos, { level: 9 }),
  ]);

  await Promise.all([
    writeFile(`${ruta}.br`, br),
    writeFile(`${ruta}.gz`, gzipado),
  ]);

  ahorro += datos.length - br.length;
  console.log(
    ruta.padEnd(50),
    String(datos.length).padStart(8),
    '->',
    String(br.length).padStart(8),
    `(${(datos.length / br.length).toFixed(2)}x)`,
  );
}

console.log(`\nAhorro total con Brotli: ${(ahorro / 1024).toFixed(1)} KiB`);
