import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

export function curriculumDir() {
  return join(process.cwd(), "src", "curriculum");
}

export function problemIds(dir = curriculumDir()) {
  const ejercicios = join(dir, "exercises");
  return readdirSync(ejercicios, { withFileTypes: true })
    .filter(
      (d) =>
        d.isDirectory() &&
        existsSync(join(ejercicios, d.name, "problema.yaml")),
    )
    .map((d) => d.name)
    .sort();
}
