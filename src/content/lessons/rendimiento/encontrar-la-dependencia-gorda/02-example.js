// razones.mjs — quien importa a quien, sobre el metafichero de esbuild
import { readFileSync } from 'node:fs';
const meta = JSON.parse(readFileSync('meta.json', 'utf8'));
const objetivo = process.argv[2];   // p.ej. 'node_modules/moment/moment.js'

for (const [salida, info] of Object.entries(meta.outputs)) {
  for (const [entrada, detalle] of Object.entries(info.inputs ?? {})) {
    if (!entrada.includes(objetivo)) continue;
    console.log(`${salida}  <-  ${entrada}  (${detalle.bytesInOutput} bytes)`);
  }
}

// Y quien la importa, desde el grafo de entradas
for (const [entrada, info] of Object.entries(meta.inputs)) {
  for (const imp of info.imports ?? []) {
    if (imp.path.includes(objetivo)) console.log(`importado por: ${entrada}`);
  }
}
