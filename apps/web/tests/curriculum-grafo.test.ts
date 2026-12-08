import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "src", "curriculum");
const content = join(import.meta.dir, "..", "src", "content");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type Nivel = string | { texto?: string; formas?: Record<string, string> };
type Item = {
  id: string;
  prerrequisitos?: string[];
  granularidad?: string;
  niveles?: Record<string, Nivel>;
};
type Ruta = {
  pasadas: {
    tema: string;
    concepto: string;
    nivel: number;
    planeado?: boolean;
  }[];
};

function cargar<T>(dir: string): Map<string, T> {
  const out = new Map<string, T>();
  for (const file of readdirSync(join(root, dir)).filter((f) =>
    f.endsWith(".yaml"),
  ))
    out.set(
      file.slice(0, -".yaml".length),
      Bun.YAML.parse(readFileSync(join(root, dir, file), "utf8")) as T,
    );
  return out;
}

const conceptos = cargar<Item>("conceptos");
const errores = cargar<Item>("errores");
const tareas = cargar<Item>("tareas");
const rutas = cargar<Ruta>("rutas");

describe("grafo del currículo", () => {
  for (const [dir, items] of [
    ["conceptos", conceptos],
    ["errores", errores],
    ["tareas", tareas],
  ] as const)
    test(`${dir}: el id es un slug igual al archivo`, () => {
      const malos = [...items]
        .filter(([file, item]) => item.id !== file || !SLUG.test(file))
        .map(([file]) => `${dir}/${file}.yaml`);
      expect(malos).toEqual([]);
    });

  test("los prerrequisitos no tienen ciclos", () => {
    const ciclos: string[] = [];
    const estado = new Map<string, "abierto" | "cerrado">();
    const visitar = (id: string, camino: string[]): void => {
      if (estado.get(id) === "cerrado" || !conceptos.has(id)) return;
      if (estado.get(id) === "abierto") {
        ciclos.push([...camino.slice(camino.indexOf(id)), id].join(" -> "));
        return;
      }
      estado.set(id, "abierto");
      for (const p of conceptos.get(id)?.prerrequisitos ?? [])
        visitar(p, [...camino, id]);
      estado.set(id, "cerrado");
    };
    for (const id of conceptos.keys()) visitar(id, []);
    expect(ciclos).toEqual([]);
  });

  test("las pasadas firmes usan niveles descritos y formas con slug", () => {
    const fallos: string[] = [];
    for (const [ruta, r] of rutas)
      for (const p of r.pasadas) {
        if (p.planeado) continue;
        const donde = `rutas/${ruta}.yaml (${p.tema}, ${p.concepto}, nivel ${p.nivel})`;
        const c = conceptos.get(p.concepto);
        if (!c) {
          fallos.push(`${donde}: el concepto no existe`);
          continue;
        }
        if (c.granularidad === "topic") continue;
        const nivel = c.niveles?.[String(p.nivel)];
        if (nivel === undefined) {
          fallos.push(`${donde}: el concepto no describe ese nivel`);
          continue;
        }
        if (p.nivel !== 1 || typeof nivel === "string") continue;
        for (const forma of Object.keys(nivel.formas ?? {}))
          if (!SLUG.test(forma))
            fallos.push(`${donde}: la forma ${forma} no es un slug`);
      }
    expect(fallos).toEqual([]);
  });

  test("las espirales de los temas apuntan a un tema o a una ruta", () => {
    const temas = new Set<string>();
    const rutasDeContenido = new Set(
      readdirSync(content, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name),
    );
    const archivos: string[] = [];
    for (const ruta of rutasDeContenido) {
      const base = join(content, ruta, "temas");
      if (!existsSync(base)) continue;
      for (const tema of readdirSync(base)) {
        const file = join(base, tema, "tema.json");
        if (existsSync(file)) {
          temas.add(`${ruta}/temas/${tema}`);
          archivos.push(file);
        }
      }
    }
    const sueltos: string[] = [];
    for (const file of archivos) {
      const tema = JSON.parse(readFileSync(file, "utf8")) as {
        espiral?: Record<string, { tema: string }[]>;
      };
      for (const lado of ["retoma", "seRetoma"])
        for (const { tema: destino } of tema.espiral?.[lado] ?? [])
          if (destino.includes("/") && !temas.has(destino))
            sueltos.push(`${file}: ${destino}`);
    }
    expect(sueltos).toEqual([]);
  });
});
