// scripts/comparar.mjs -> node scripts/comparar.mjs base.json actual.json
import { readFileSync } from 'node:fs';

const [, , rutaBase, rutaActual] = process.argv;
const base = JSON.parse(readFileSync(rutaBase, 'utf8'));
const actual = JSON.parse(readFileSync(rutaActual, 'utf8'));

const claves = new Set([...Object.keys(base), ...Object.keys(actual)]);
const filas = [];
let totalBase = 0;
let totalActual = 0;

for (const clave of claves) {
  const b = base[clave]?.brotli ?? 0;
  const a = actual[clave]?.brotli ?? 0;
  totalBase += b;
  totalActual += a;
  if (a === b) continue;
  filas.push({
    fichero: clave,
    antes: b,
    ahora: a,
    delta: a - b,
    // Sin base no hay porcentaje: es un fichero nuevo.
    pct: b === 0 ? null : ((a - b) / b) * 100,
    estado: b === 0 ? 'nuevo' : a === 0 ? 'eliminado' : 'cambiado',
  });
}

filas.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));

// Doble umbral: absoluto y relativo. Los dos hacen falta.
const UMBRAL_BYTES = 1024;
const UMBRAL_PCT = 2;
const relevantes = filas.filter(
  (f) => Math.abs(f.delta) >= UMBRAL_BYTES ||
         (f.pct !== null && Math.abs(f.pct) >= UMBRAL_PCT)
);

console.log(JSON.stringify({
  totalBase, totalActual, deltaTotal: totalActual - totalBase,
  filas: relevantes,
}, null, 2));
