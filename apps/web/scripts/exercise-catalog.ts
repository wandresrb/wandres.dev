import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "prettier";
import {
  ejerciciosVigentes,
  invalidacionesDelLedger,
  leerLedger,
  type Ledger,
} from "../src/lib/ejercicios/ledger";
import type { CatalogoEjercicios } from "../src/api/catalog-content";

export const OUTPUT = join(
  import.meta.dir,
  "../src/api/exercise-catalog.generated.json",
);

export function buildExerciseCatalog(
  ledger: Ledger = leerLedger(),
  vigentes = ejerciciosVigentes(),
): CatalogoEjercicios {
  const vigente: Record<string, string> = {};
  for (const { id, version } of vigentes) {
    if (!ledger[version])
      throw new Error(
        `${id}: la versión ${version} no está en versiones.json: bun scripts/versiones.ts`,
      );
    vigente[id] = version;
  }
  const declaradas = invalidacionesDelLedger(ledger);
  const porVersion = new Map<
    string,
    CatalogoEjercicios["invalidaciones"][number]
  >();
  for (const [hash, entrada] of Object.entries(ledger))
    for (const d of declaradas) {
      if (d.problema !== entrada.problema || entrada.partes[d.parte] !== d.hash)
        continue;
      const candidata = {
        invalidatedAt: d.desde,
        part: d.parte,
        partHash: d.hash,
        problemId: entrada.problema,
        reason: d.motivo,
        versionHash: hash,
      };
      const actual = porVersion.get(hash);
      const clave = (x: typeof candidata) =>
        `${x.invalidatedAt}\0${x.part}\0${x.partHash}`;
      if (!actual || clave(candidata) < clave(actual))
        porVersion.set(hash, candidata);
    }
  const invalidaciones = [...porVersion.values()].sort(
    (a, b) =>
      (a.invalidatedAt < b.invalidatedAt
        ? -1
        : a.invalidatedAt > b.invalidatedAt
          ? 1
          : 0) || (a.versionHash < b.versionHash ? -1 : 1),
  );
  const versiones: CatalogoEjercicios["versiones"] = {};
  for (const hash of Object.keys(ledger).sort()) {
    const e = ledger[hash]!;
    const inv = porVersion.get(hash);
    versiones[hash] = {
      ...(inv && {
        invalidada: { reason: inv.reason, since: inv.invalidatedAt },
      }),
      problema: e.problema,
      ...(e.tarea && { tarea: e.tarea }),
      variantes: e.variantes,
    };
  }
  return {
    invalidaciones,
    problemas: [
      ...new Set(Object.values(ledger).map((e) => e.problema)),
    ].sort(),
    versiones,
    vigentes: vigente,
  };
}

if (import.meta.main) {
  const text = await format(JSON.stringify(buildExerciseCatalog()), {
    parser: "json",
  });
  if (process.argv.includes("--check")) {
    if (readFileSync(OUTPUT, "utf8") !== text) {
      console.error(
        "exercise-catalog.generated.json está desactualizado: bun scripts/exercise-catalog.ts",
      );
      process.exit(1);
    }
  } else writeFileSync(OUTPUT, text);
}
