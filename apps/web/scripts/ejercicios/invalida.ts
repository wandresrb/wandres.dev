import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..", "src", "curriculum");
const PARTES_CASOS = new Set(["casos-publicos", "casos-ocultos"]);

type Entrada = { parte?: unknown; hash?: unknown; motivo?: unknown };

function git(root: string, ...args: string[]): { ok: boolean; out: string } {
  const r = Bun.spawnSync(["git", "-C", root, ...args]);
  return { ok: r.exitCode === 0, out: r.stdout.toString() };
}

function entradas(texto: string | null): Map<string, Entrada> {
  const out = new Map<string, Entrada>();
  if (texto === null) return out;
  const doc = Bun.YAML.parse(texto) as { invalida?: Entrada[] } | null;
  for (const e of doc?.invalida ?? [])
    out.set(JSON.stringify(Object.entries(e).sort()), e);
  return out;
}

function describe(e: Entrada): string {
  return `{ parte: ${e.parte}, hash: ${e.hash}, motivo: ${e.motivo} }`;
}

export function invalidaGate(base: string, root = ROOT): string[] {
  const errors: string[] = [];
  const diff = (filtro: string) =>
    git(
      root,
      "diff",
      "--relative",
      "--name-only",
      "--no-renames",
      `--diff-filter=${filtro}`,
      base,
      "HEAD",
      "--",
      "exercises",
    )
      .out.split("\n")
      .filter(Boolean);
  const tocados = new Set(diff("ACDMRTUXB").map((f) => f.split("/")[1]!));
  const agregados = diff("A");

  for (const id of [...tocados].sort()) {
    const ruta = `exercises/${id}/problema.yaml`;
    const antes = git(root, "show", `${base}:./${ruta}`);
    const despues = git(root, "show", `HEAD:./${ruta}`);
    const viejas = entradas(antes.ok ? antes.out : null);
    const nuevas = entradas(despues.ok ? despues.out : null);

    for (const [clave, e] of viejas)
      if (!nuevas.has(clave))
        errors.push(
          `${ruta}: la entrada de invalida ${describe(e)} ya está en main y no se borra ni se cambia`,
        );

    const agregadasCasos = [...nuevas]
      .filter(([clave]) => !viejas.has(clave))
      .map(([, e]) => e)
      .filter((e) => PARTES_CASOS.has(String(e.parte).split("@")[0]!));
    if (agregadasCasos.length === 0) continue;
    const equivocadas = agregados.filter((f) =>
      new RegExp(`^exercises/${id}/autor/.+/equivocadas/`).test(f),
    );
    if (equivocadas.length === 0)
      errors.push(
        `${ruta}: agrega invalida de ${agregadasCasos.map((e) => e.parte).join(", ")} sin agregar una equivocada en exercises/${id}/autor/<lenguaje>/equivocadas/`,
      );
  }
  return errors;
}

if (import.meta.main) {
  const base = process.argv[2] ?? process.env.CI_MERGE_REQUEST_DIFF_BASE_SHA;
  if (!base) {
    console.error("invalida: falta la base del diff");
    process.exit(1);
  }
  const errors = invalidaGate(base);
  for (const e of errors) console.error(e);
  console.log(
    errors.length ? `${errors.length} fallos` : "invalida: sin fallos",
  );
  process.exit(errors.length ? 1 : 0);
}
