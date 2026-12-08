import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  apiCountSql,
  apiDeleteSql,
  assertUserId,
  userEmailSql,
} from "./student-data";

type Target = { name: string; config: string };

const PROD: Target = { name: "wandres-prod", config: "wrangler.toml" };
const PREVIEW: Target = {
  name: "wandres-preview",
  config: "wrangler.preview-migrations.toml",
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
  if (run.exitCode !== 0)
    throw new Error(
      `wrangler falló en ${target.name}:\n${run.stderr.toString()}`,
    );
  const parsed = JSON.parse(run.stdout.toString()) as {
    results?: Record<string, unknown>[];
  }[];
  return parsed.flatMap((entry) => entry.results ?? []);
}

const query = (target: Target, sql: string) =>
  wrangler(target, "--command", sql);

function apply(target: Target, statements: string[]) {
  const dir = mkdtempSync(join(tmpdir(), "delete-student-"));
  try {
    const file = join(dir, "delete.sql");
    writeFileSync(file, statements.join("\n"));
    wrangler(target, "--file", file);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const counts = (api: Target, userId: string, email: string | null) =>
  query(api, apiCountSql(userId, email)) as { t: string; n: number }[];

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const confirmIndex = args.indexOf("--confirm");
const confirm = confirmIndex >= 0 ? args[confirmIndex + 1] : undefined;
const userId = args.find(
  (arg, index) => !arg.startsWith("--") && index !== confirmIndex + 1,
);
if (!userId) {
  console.error(
    "Uso: delete-student.ts <user_id> [--execute --confirm <user_id>] [--preview]",
  );
  process.exit(2);
}
assertUserId(userId);
if (flag("--execute") && confirm !== userId) {
  console.error("--execute pide repetir el user_id: --confirm <user_id>");
  process.exit(2);
}

const api = flag("--preview") ? PREVIEW : PROD;
console.log(`D1 de alumnos: ${api.name}`);
console.log(
  "AVISO: es una D1 remota con datos reales (la de preview la comparten todas las previews). " +
    "Revisa el simulacro antes de usar --execute.",
);

const email =
  (query(api, userEmailSql(userId))[0]?.email as string | undefined) ?? null;
if (email === null)
  console.warn(
    "AVISO: el usuario no está en `user` (¿ya se borró?). Se omite `verification`, que se borra por correo.",
  );

const before = counts(api, userId, email);
for (const { t, n } of before) console.log(`${String(n).padStart(6)}  ${t}`);
const total = before.reduce((sum, { n }) => sum + n, 0);
if (!flag("--execute")) {
  console.log(`\nSimulacro: ${total} filas. No se borró nada.`);
  process.exit(0);
}

apply(api, apiDeleteSql(userId, email));

const left = counts(api, userId, email).filter(({ n }) => n > 0);
if (left.length) {
  console.error("Quedaron filas:", left);
  process.exit(1);
}
console.log(`\nBorrado: ${total} filas. D1 de alumnos sin filas de ${userId}.`);
