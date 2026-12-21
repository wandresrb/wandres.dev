// scripts/por-ruta.mjs — coste real de cada punto de entrada
import { readFileSync } from 'node:fs';
import { brotliCompressSync } from 'node:zlib';

const manifiesto = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'));
const peso = (f) => brotliCompressSync(readFileSync(`dist/${f}`)).length;

function cierre(clave, vistos = new Set()) {
  if (vistos.has(clave)) return vistos;
  vistos.add(clave);
  const e = manifiesto[clave];
  for (const dep of [...(e.imports ?? []), ...(e.dynamicImports ?? [])]) {
    // Solo los estaticos cuentan para la carga inicial
    if ((e.imports ?? []).includes(dep)) cierre(dep, vistos);
  }
  return vistos;
}

for (const [clave, e] of Object.entries(manifiesto)) {
  if (!e.isEntry) continue;
  const ficheros = [...cierre(clave)].map((k) => manifiesto[k].file);
  const total = ficheros.reduce((s, f) => s + peso(f), 0);
  console.log(clave.padEnd(40), (total / 1024).toFixed(1) + ' KB', `(${ficheros.length} ficheros)`);
}
