// scripts/manifiesto.mjs -> node scripts/manifiesto.mjs dist manifiesto.json
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { brotliCompressSync, constants } from 'node:zlib';
import { join, extname } from 'node:path';

const [, , raiz, salida] = process.argv;

function ficheros(dir) {
  const lista = [];
  for (const entrada of readdirSync(dir)) {
    const ruta = join(dir, entrada);
    if (statSync(ruta).isDirectory()) lista.push(...ficheros(ruta));
    else lista.push(ruta);
  }
  return lista;
}

// Quita el hash y deja nombre logico mas extension.
function nombreLogico(ruta) {
  const base = ruta.slice(raiz.length + 1);
  return base.replace(/[.-][0-9a-f]{8,}(\.[\w.]+)$/, '$1');
}

const manifiesto = {};
for (const ruta of ficheros(raiz)) {
  const ext = extname(ruta);
  if (!['.js', '.css', '.mjs'].includes(ext)) continue;
  const bytes = readFileSync(ruta);
  const clave = nombreLogico(ruta);
  const comprimido = brotliCompressSync(bytes, {
    // Nivel fijo: comparar con niveles distintos no significa nada.
    params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
  }).length;
  const previo = manifiesto[clave] || { crudo: 0, brotli: 0 };
  manifiesto[clave] = {
    crudo: previo.crudo + bytes.length,
    brotli: previo.brotli + comprimido,
  };
}

writeFileSync(salida, JSON.stringify(manifiesto, null, 2));
