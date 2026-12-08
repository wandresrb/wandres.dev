import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "prettier";
import { curriculumDir } from "../src/lib/study/curriculum-dir";

const DIR = join(curriculumDir(), "conceptos");
export const OUTPUT = join(
  import.meta.dir,
  "../src/api/concept-catalog.generated.json",
);
const RUTAS = join(curriculumDir(), "rutas");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function buildConceptCatalog() {
  const concepts = readdirSync(DIR)
    .filter((file) => file.endsWith(".yaml"))
    .map((file) => file.slice(0, -".yaml".length))
    .sort();
  const forms: Record<
    string,
    Record<string, { id: string; desde?: string }[]>
  > = {};
  for (const id of concepts) {
    const file = Bun.YAML.parse(
      readFileSync(join(DIR, `${id}.yaml`), "utf8"),
    ) as { id?: string; niveles?: Record<string, unknown> };
    if (file.id !== id || !SLUG.test(id))
      throw new Error(
        `src/curriculum/conceptos/${id}.yaml: el id debe ser un slug igual al archivo`,
      );
    for (const [level, value] of Object.entries(file.niveles ?? {})) {
      const mapa = (value as { formas?: Record<string, unknown> } | null)
        ?.formas;
      if (!mapa || typeof mapa !== "object") continue;
      (forms[id] ??= {})[level] = Object.entries(mapa)
        .map(([formId, form]) => {
          const desde = (form as { desde?: unknown } | null)?.desde;
          return {
            id: formId,
            ...(desde !== undefined && { desde: String(desde).slice(0, 10) }),
          };
        })
        .sort((a, b) => (a.id < b.id ? -1 : 1));
    }
  }
  const passes: Record<string, Record<string, number[]>> = {};
  for (const file of readdirSync(RUTAS)
    .filter((f) => f.endsWith(".yaml"))
    .sort()) {
    const route = Bun.YAML.parse(readFileSync(join(RUTAS, file), "utf8")) as {
      ruta: string;
      estado?: string;
      pasadas?: { concepto: string; nivel: number; planeado?: boolean }[];
    };
    if (route.estado === "planeada") continue;
    const byConcept: Record<string, number[]> = {};
    for (const pass of route.pasadas ?? []) {
      if (pass.planeado) continue;
      const levels = (byConcept[pass.concepto] ??= []);
      if (!levels.includes(pass.nivel)) levels.push(pass.nivel);
    }
    for (const levels of Object.values(byConcept)) levels.sort((a, b) => a - b);
    passes[route.ruta] = Object.fromEntries(
      Object.entries(byConcept).sort(([a], [b]) => (a < b ? -1 : 1)),
    );
  }
  return { concepts, forms, passes };
}

if (import.meta.main) {
  const text = await format(JSON.stringify(buildConceptCatalog()), {
    parser: "json",
  });
  if (process.argv.includes("--check")) {
    if (readFileSync(OUTPUT, "utf8") !== text) {
      console.error(
        "concept-catalog.generated.json está desactualizado: bun scripts/concept-catalog.ts",
      );
      process.exit(1);
    }
  } else writeFileSync(OUTPUT, text);
}
