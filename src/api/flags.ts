import type { Database } from "./env";

export const FLAGS = {
  ejemplo: false,
} as const satisfies Record<string, boolean>;

export type FlagName = keyof typeof FLAGS;
export type Flags = Record<FlagName, boolean>;

export const FLAG_TTL_MS = 30_000;

export const isFlagName = (name: string): name is FlagName =>
  Object.hasOwn(FLAGS, name);

let cache: { flags: Promise<Flags>; expires: number } | null = null;

export function resetFlagCache() {
  cache = null;
}

async function load(db: Database): Promise<Flags> {
  const flags: Flags = { ...FLAGS };
  try {
    const { results } = await db
      .prepare("SELECT name, enabled FROM feature_flag")
      .all<{ name: string; enabled: number }>();
    for (const row of results)
      if (isFlagName(row.name)) flags[row.name] = row.enabled === 1;
  } catch (error) {
    console.warn(
      "flags: no pude leer feature_flag, uso los valores por defecto",
      error,
    );
  }
  return flags;
}

export function readFlags(db: Database, now = Date.now()): Promise<Flags> {
  if (!cache || cache.expires <= now)
    cache = { flags: load(db), expires: now + FLAG_TTL_MS };
  return cache.flags;
}

export async function isEnabled(
  db: Database,
  name: FlagName,
  now = Date.now(),
): Promise<boolean> {
  return (await readFlags(db, now))[name];
}
