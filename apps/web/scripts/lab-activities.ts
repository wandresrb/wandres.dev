import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { join } from "node:path";
import {
  studyActivitySchema,
  type StudyActivity,
} from "../src/api/contract/study";
import {
  resolveMastery,
  type LabRoute,
  type ResolvedMastery,
} from "./lab-mastery";
import { curriculumDir } from "../src/lib/study/curriculum-dir";

export const OUTPUT = join(
  import.meta.dir,
  "../src/api/lab-activities.generated.json",
);

export function buildLabActivities() {
  const route = Bun.YAML.parse(
    readFileSync(join(curriculumDir(), "rutas/estructuras-datos.yaml"), "utf8"),
  ) as LabRoute;
  const base = join(import.meta.dir, `../src/content/${route.ruta}/temas`);
  const prefix = `${route.ruta}/temas/`;
  const activities: StudyActivity[] = [];
  const mastery: Record<string, ResolvedMastery> = {};
  for (const tema of readdirSync(base).sort()) {
    const dir = join(base, tema, "ejercicios");
    const own = readdirSync(dir)
      .filter((file) => file.endsWith(".yaml"))
      .sort()
      .map((file) =>
        Bun.YAML.parse(readFileSync(join(dir, file), "utf8")),
      ) as Record<string, unknown>[];
    const graded = own
      .filter((a) => !a.calentamiento)
      .map((a) => studyActivitySchema.parse(a));
    const stray = graded.filter((a) => !a.id.startsWith(`${prefix}${tema}/`));
    if (stray.length)
      throw new Error(
        `actividades fuera de ${prefix}${tema}/: ${stray.map((a) => a.id).join(", ")}`,
      );
    activities.push(...graded);
    Object.assign(
      mastery,
      resolveMastery(route, tema, `${prefix}${tema}/`, graded),
    );
  }
  return { prefix, activities, mastery };
}

export const render = async () =>
  format(JSON.stringify(buildLabActivities()), { parser: "json" });

if (import.meta.main) {
  const text = await render();
  if (process.argv.includes("--check")) {
    if (readFileSync(OUTPUT, "utf8") !== text) {
      console.error(
        "lab-activities.generated.json está desactualizado: bun scripts/lab-activities.ts",
      );
      process.exit(1);
    }
  } else writeFileSync(OUTPUT, text);
}
