// revisar-lottie.mjs — node revisar-lottie.mjs animacion.json
import { readFileSync } from "node:fs";

const LIMITE_TRAZADOS = 60;
const LIMITE_KEYFRAMES = 4000;

const datos = JSON.parse(readFileSync(process.argv[2], "utf8"));

let trazados = 0;
let keyframes = 0;
const avisos = [];

function recorrerFormas(items, factor) {
  for (const item of items) {
    if (item.ty === "gr") {
      let sub = 1;
      const rep = item.it?.find((i) => i.ty === "rp");
      if (rep) {
        sub = rep.c?.a === 0 ? rep.c.k : 1;
        avisos.push(`Repetidor con ${sub} copias`);
      }
      recorrerFormas(item.it ?? [], factor * sub);
    } else if (["sh", "rc", "el", "sr"].includes(item.ty)) {
      trazados += factor;
    }
    contarKeyframes(item);
  }
}

function contarKeyframes(nodo) {
  if (nodo == null || typeof nodo !== "object") return;
  if (nodo.a === 1 && Array.isArray(nodo.k)) keyframes += nodo.k.length;
  for (const valor of Object.values(nodo)) {
    if (typeof valor === "object") contarKeyframes(valor);
  }
}

for (const capa of datos.layers ?? []) {
  if (capa.ty === 4) recorrerFormas(capa.shapes ?? [], 1);
  if (capa.ty === 5) avisos.push(`Capa de texto sin vectorizar: ${capa.nm}`);
  if (capa.hasOwnProperty("tt")) avisos.push(`Track matte en la capa ${capa.nm}`);
  contarKeyframes(capa.ks);
}

const duracion = (datos.op - datos.ip) / datos.fr;
console.log(`Duracion: ${duracion.toFixed(2)} s a ${datos.fr} fps`);
console.log(`Trazados dibujados: ${trazados}`);
console.log(`Keyframes totales: ${keyframes}`);
avisos.forEach((a) => console.log(`  aviso: ${a}`));

if (trazados > LIMITE_TRAZADOS || keyframes > LIMITE_KEYFRAMES) {
  console.error("Fuera de presupuesto");
  process.exit(1);
}
