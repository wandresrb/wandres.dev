// scripts/presupuesto-paquetes.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { join } from 'node:path';

const LIMITES = {
  'entrada-principal': 145 * 1024,
  'entrada-panel':     260 * 1024,
  'compartido':         90 * 1024,
};

function comprimido(ruta) {
  const bytes = readFileSync(ruta);
  return {
    gzip: gzipSync(bytes, { level: 9 }).length,
    brotli: brotliCompressSync(bytes).length,
  };
}

// Los nombres llevan hash: se agrupa por nombre logico.
function nombreLogico(fichero) {
  return fichero.replace(/[.-][0-9a-f]{8,}(\.\w+)$/, '$1').replace(/\.\w+$/, '');
}

const dir = 'dist/assets';
const totales = new Map();
for (const f of readdirSync(dir)) {
  if (!f.endsWith('.js')) continue;
  const ruta = join(dir, f);
  if (!statSync(ruta).isFile()) continue;
  const clave = nombreLogico(f);
  const { brotli } = comprimido(ruta);
  totales.set(clave, (totales.get(clave) || 0) + brotli);
}

let fallo = false;
for (const [clave, limite] of Object.entries(LIMITES)) {
  const real = totales.get(clave);
  if (real === undefined) {
    console.error(`FALTA  ${clave}: no se ha encontrado ningun fichero`);
    fallo = true;
    continue;
  }
  const kb = (n) => (n / 1024).toFixed(1) + ' KB';
  if (real > limite) {
    console.error(
      `EXCEDE ${clave}: ${kb(real)} sobre un limite de ${kb(limite)} ` +
      `(+${kb(real - limite)})`
    );
    fallo = true;
  } else {
    console.log(`OK     ${clave}: ${kb(real)} de ${kb(limite)}`);
  }
}
process.exit(fallo ? 1 : 0);
