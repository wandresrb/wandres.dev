// scripts/tamanos.mjs — ejecutar tras la compilacion
import { readdir, readFile, stat } from 'node:fs/promises';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { join } from 'node:path';

const dir = 'dist/assets';
const filas = [];
for (const f of await readdir(dir)) {
  if (!f.endsWith('.js')) continue;
  const buf = await readFile(join(dir, f));
  filas.push({
    fichero: f,
    minificado: buf.length,
    gzip: gzipSync(buf).length,
    brotli: brotliCompressSync(buf).length,
  });
}
filas.sort((a, b) => b.brotli - a.brotli);
console.table(filas);
console.log('TOTAL brotli KB:', (filas.reduce((s, r) => s + r.brotli, 0) / 1024).toFixed(1));
