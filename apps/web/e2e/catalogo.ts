import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

export interface Clase {
  ruta: string;
  slug: string;
  href: string;
}

const contenido = join(import.meta.dirname, "..", "src", "content");
const dist = join(import.meta.dirname, "..", "dist", "client");

export const PREFIJOS: Record<string, string> = {
  meson: "meson",
  algoritmos: "algoritmos",
  cpp: "cpp",
  "estructuras-datos": "datastructures",
};
export const RUTAS = Object.keys(PREFIJOS);

export function clasesDe(ruta: string): Clase[] {
  const temas = join(contenido, ruta, "temas");
  if (!existsSync(temas)) return [];
  return readdirSync(temas)
    .filter((slug) => {
      const json = join(temas, slug, "tema.json");
      return existsSync(json) && JSON.parse(readFileSync(json, "utf8")).clase;
    })
    .sort()
    .map((slug) => ({ ruta, slug, href: `/${PREFIJOS[ruta]}/${slug}` }));
}

export const todas = () => RUTAS.flatMap(clasesDe);

export const construida = (c: Clase) =>
  existsSync(join(dist, c.href, "index.html"));

export function seleccion(env = process.env.E2E_CLASES): Clase[] {
  const pedidos = (env ?? "meson")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const todos = todas();
  const elegidas = new Map<string, Clase>();
  for (const p of pedidos) {
    const halladas =
      p === "*"
        ? todos
        : todos.filter((c) => c.ruta === p || `${c.ruta}/${c.slug}` === p);
    if (!halladas.length) throw new Error(`E2E_CLASES: no hay clase «${p}»`);
    for (const c of halladas) elegidas.set(`${c.ruta}/${c.slug}`, c);
  }
  return [...elegidas.values()];
}
