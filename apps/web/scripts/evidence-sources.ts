import lab from "../src/api/lab-activities.generated.json";

export const VERIFIED_SOURCES = [
  "server_evaluated",
  "server_verified",
] as const;

const literal = (value: string) => `'${value.replaceAll("'", "''")}'`;
const USER_ID = /^[A-Za-z0-9_-]{1,128}$/;

export function evidenceSourcesSql(userId?: string): string {
  if (userId !== undefined && !USER_ID.test(userId))
    throw new Error(`user_id inválido: ${JSON.stringify(userId)}`);
  return `SELECT CASE WHEN activity_id LIKE ${literal(`${lab.prefix}%`)} THEN 'laboratorio' ELSE 'otros' END AS grupo, source, COUNT(*) AS n FROM learning_evidence${userId === undefined ? "" : ` WHERE user_id = ${literal(userId)}`} GROUP BY 1, 2 ORDER BY 1, 2`;
}

export type SourceCount = {
  grupo: "laboratorio" | "otros";
  source: string;
  n: number;
};

export function unverifiedInLab(rows: SourceCount[]): number {
  return rows
    .filter(
      (row) =>
        row.grupo === "laboratorio" &&
        !(VERIFIED_SOURCES as readonly string[]).includes(row.source),
    )
    .reduce((sum, row) => sum + row.n, 0);
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const userId = args.find((arg) => !arg.startsWith("--"));
  const target = args.includes("--preview")
    ? {
        name: "wandres-preview",
        config: "apps/web/wrangler.preview-migrations.toml",
      }
    : { name: "wandres-prod", config: "apps/web/wrangler.toml" };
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
      "--command",
      evidenceSourcesSql(userId),
    ],
    { stdout: "pipe", stderr: "pipe" },
  );
  if (run.exitCode !== 0) {
    console.error(run.stderr.toString());
    process.exit(2);
  }
  const rows = (
    JSON.parse(run.stdout.toString()) as { results?: SourceCount[] }[]
  ).flatMap((entry) => entry.results ?? []);
  console.log(
    `D1 ${target.name}${userId ? ` · alumno ${userId}` : ""} (solo lectura)`,
  );
  for (const { grupo, source, n } of rows)
    console.log(
      `${grupo.padEnd(12)} ${source.padEnd(17)} ${String(n).padStart(6)}`,
    );
  const bad = unverifiedInLab(rows);
  if (bad > 0) {
    console.error(
      `\n${bad} filas del tema laboratorio sin verificar (client_reported): quedan fuera de la señal.`,
    );
    process.exit(1);
  }
  console.log("\nTodo el tema laboratorio está verificado por el servidor.");
}
