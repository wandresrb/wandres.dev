import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "astro/zod";
import { parse } from "yaml";
import { curriculumDir } from "./curriculum-dir";

const unidadSchema = z
  .object({ numero: z.number().int().min(0), titulo: z.string().min(1) })
  .passthrough();
const rutaSchema = z
  .object({
    unidades: z.array(unidadSchema).default([]),
  })
  .passthrough();

export interface Unidad {
  numero: number;
  titulo: string;
}

function leerRuta(ruta: string, dir: string) {
  const file = join(dir, "rutas", `${ruta}.yaml`);
  return existsSync(file)
    ? rutaSchema.parse(parse(readFileSync(file, "utf8")) ?? {})
    : rutaSchema.parse({});
}

export function unidadesDe(ruta: string, dir = curriculumDir()): Unidad[] {
  return leerRuta(ruta, dir).unidades.map(({ numero, titulo }) => ({
    numero,
    titulo,
  }));
}
