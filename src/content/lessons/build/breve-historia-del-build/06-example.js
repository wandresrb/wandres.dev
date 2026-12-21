// ESM (estandar, 2015): estatico, import y export
import { readFileSync } from "node:fs";
export function leer(ruta) {
  return readFileSync(ruta, "utf8");
}
