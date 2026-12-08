import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Database, Statement } from "../src/api/env";
import {
  readInvalidated,
  recomputeTrio,
  trios,
} from "../src/api/mastery-store";
import { MASTERY_RULE } from "../src/api/mastery-rule";

type Target = { name: string; config: string };
const PROD: Target = { name: "wandres-prod", config: "apps/web/wrangler.toml" };
const PREVIEW: Target = {
  name: "wandres-preview",
  config: "apps/web/wrangler.preview-migrations.toml",
};

function wrangler(
  target: Target,
  option: "--command" | "--file",
  value: string,
) {
  const run = Bun.spawnSync(
    [
      "bunx",
      "wrangler",
      "d1",
      "execute",
      target.name,
      "--remote",
      "--config",
      target.config,
      "--json",
      option,
      value,
    ],
    { stdout: "pipe", stderr: "pipe" },
  );
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  return (
    JSON.parse(run.stdout.toString()) as {
      results?: Record<string, unknown>[];
    }[]
  ).flatMap((entry) => entry.results ?? []);
}

function remote(target: Target, writes: string[]): Database {
  const literal = (value: unknown) =>
    value === null || value === undefined
      ? "NULL"
      : typeof value === "number"
        ? String(value)
        : `'${String(value).replaceAll("'", "''")}'`;
  const prepare = (sql: string): Statement => {
    let args: unknown[] = [];
    const inline = () => {
      let i = 0;
      return sql.replace(/\?/g, () => literal(args[i++]));
    };
    const statement: Statement = {
      bind(...values) {
        args = values;
        return statement;
      },
      async first<T>() {
        return (
          (wrangler(target, "--command", inline())[0] as T | undefined) ?? null
        );
      },
      async all<T>() {
        return { results: wrangler(target, "--command", inline()) as T[] };
      },
      async run() {
        writes.push(`${inline()};`);
        return undefined;
      },
    };
    return statement;
  };
  return {
    prepare,
    async exec() {},
    async batch(statements) {
      for (const statement of statements) await statement.run();
      return [];
    },
  };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const target = args.includes("--preview") ? PREVIEW : PROD;
  const versionIndex = args.indexOf("--version");
  const versionHash = versionIndex >= 0 ? args[versionIndex + 1] : undefined;
  if (versionHash !== undefined && !/^[a-f0-9]{64}$/.test(versionHash)) {
    console.error("--version pide un hash de 64 hex");
    process.exit(2);
  }
  console.log(
    `D1 ${target.name} (remota, con datos reales; la D1 de preview la comparten todas las previews)`,
  );
  const writes: string[] = [];
  const db = remote(target, writes);
  const all = await trios(
    db,
    versionHash ? { versionHash } : { staleRuleVersion: MASTERY_RULE.version },
  );
  console.log(
    `${all.length} tríos por recalcular (regla v${MASTERY_RULE.version}).`,
  );
  if (!args.includes("--execute")) {
    console.log(
      "Simulacro: no se escribió nada. Usa --execute para recalcular.",
    );
    process.exit(0);
  }
  if (all.length === 0) {
    console.log("Nada que recalcular.");
    process.exit(0);
  }
  const invalidated = await readInvalidated(db);
  for (const trio of all) {
    const statements = await recomputeTrio(
      db,
      trio.userId,
      trio.conceptId,
      trio.level,
      { invalidated },
    );
    await db.batch(statements);
  }
  const dir = mkdtempSync(join(tmpdir(), "recalculate-mastery-"));
  try {
    const file = join(dir, "recalculate.sql");
    writeFileSync(file, writes.join("\n"));
    wrangler(target, "--file", file);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  console.log(`Recalculados ${all.length} tríos.`);
}
