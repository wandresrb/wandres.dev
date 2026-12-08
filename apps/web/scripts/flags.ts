import { $ } from "bun";
import { FLAGS, isFlagName } from "../src/api/flags";

export const ENTORNOS = {
  local: ["--local"],
  staging: ["--remote", "--config", "wrangler.preview-migrations.toml"],
  produccion: ["--remote"],
} as const;

export type Entorno = keyof typeof ENTORNOS;

const isEntorno = (value: string): value is Entorno =>
  Object.hasOwn(ENTORNOS, value);

export const LISTAR =
  "SELECT name, enabled, updated_at FROM feature_flag ORDER BY name;";

export function cambiar(nombre: string, valor: string): string {
  if (!isFlagName(nombre))
    throw new Error(
      `flag desconocido: ${nombre}. Los flags son: ${Object.keys(FLAGS).join(", ")}`,
    );
  if (valor !== "on" && valor !== "off")
    throw new Error(`valor inválido: ${valor}. Usa on u off`);
  const enabled = valor === "on" ? 1 : 0;
  return `INSERT INTO feature_flag(name, enabled, updated_at) VALUES ('${nombre}', ${enabled}, datetime('now')) ON CONFLICT(name) DO UPDATE SET enabled = excluded.enabled, updated_at = excluded.updated_at;`;
}

export function destino(entorno: string): readonly string[] {
  if (!isEntorno(entorno))
    throw new Error(
      `entorno desconocido: ${entorno}. Usa ${Object.keys(ENTORNOS).join(", ")}`,
    );
  return ENTORNOS[entorno];
}

export function comando(argv: string[]): { sql: string; entorno: string } {
  const [accion, ...resto] = argv;
  if (accion === "ver" && resto.length === 1)
    return { sql: LISTAR, entorno: resto[0]! };
  if (accion === "cambiar" && resto.length === 3) {
    const [nombre, valor, entorno] = resto as [string, string, string];
    return { sql: cambiar(nombre, valor), entorno };
  }
  throw new Error(
    "uso: bun scripts/flags.ts ver <entorno> | cambiar <nombre> <on|off> <entorno>",
  );
}

if (import.meta.main) {
  try {
    const { sql, entorno } = comando(process.argv.slice(2));
    const flags = destino(entorno);
    await $`bunx wrangler d1 execute DB ${flags} --command ${sql}`;
  } catch (error) {
    console.error(`flags: ${error instanceof Error ? error.message : error}`);
    process.exit(1);
  }
}
