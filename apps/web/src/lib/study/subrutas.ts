import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "astro/zod";
import { parse } from "yaml";
import { curriculumDir } from "./curriculum-dir";

const subrutaSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    titulo: z.string().min(1),
    descripcion: z.string().min(1),
    tipo: z.enum(["especialidad", "herramienta"]),
    estado: z.enum(["publicada", "retenida", "planeada", "nueva"]),
    ruta: z.string().optional(),
    sale_de: z.number().int().min(0).optional(),
    retoma: z.array(z.string().min(1)).optional(),
    temas: z.array(z.string().min(1)).optional(),
    proyecto: z.string().min(1).optional(),
  })
  .strict();

export type Subruta = z.infer<typeof subrutaSchema>;

export function parseSubrutas(ruta: string, text: string): Subruta[] {
  const data = parse(text) as { subrutas?: unknown };
  const subrutas = z.array(subrutaSchema).parse(data?.subrutas ?? []);
  for (const s of subrutas) {
    if (!s.id.startsWith(`${ruta}-`))
      throw new Error(`Subruta ${s.id} fuera de la ruta ${ruta}`);
    if ((s.tipo === "herramienta") !== (s.ruta !== undefined))
      throw new Error(
        `Subruta ${s.id}: solo una herramienta lleva a otra ruta`,
      );
  }
  return subrutas;
}

export function subrutasDe(ruta: string, dir = curriculumDir()): Subruta[] {
  const file = join(dir, "rutas", `${ruta}.yaml`);
  return existsSync(file)
    ? parseSubrutas(ruta, readFileSync(file, "utf8"))
    : [];
}

export const subrutaAncla = (id: string) => `subruta-${id}`;
