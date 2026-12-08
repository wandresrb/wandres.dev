import { $ } from "bun";

const SIN_PENDIENTES = "No migrations to apply";

export function pending(output: string, exitCode: number): string[] | null {
  if (exitCode !== 0) return null;
  if (output.includes(SIN_PENDIENTES)) return [];
  const pendientes = [
    ...new Set(output.match(/\b\d{4}_[A-Za-z0-9_-]+\.sql\b/g) ?? []),
  ];
  return pendientes.length > 0 ? pendientes : null;
}

export function evaluate(
  output: string,
  exitCode: number,
): { ok: boolean; message: string } {
  const pendientes = pending(output, exitCode);
  if (pendientes?.length === 0) {
    return { ok: true, message: "Sin migraciones pendientes en producción." };
  }
  if (pendientes) {
    return {
      ok: false,
      message: `Hay migraciones pendientes en producción: aplícalas con \`just desplegar-produccion\`. Pendientes: ${pendientes.join(", ")}`,
    };
  }
  return {
    ok: false,
    message: `no pude leer las migraciones pendientes (wrangler salió con ${exitCode}). Revisa la salida:\n${output.trim()}`,
  };
}

if (import.meta.main) {
  const binding = process.argv[2];
  if (!binding) {
    console.error("uso: bun d1-guard.ts <BINDING>");
    process.exit(1);
  }
  const result = await $`bunx wrangler d1 migrations list ${binding} --remote`
    .nothrow()
    .quiet();
  const output = `${result.stdout.toString()}${result.stderr.toString()}`;
  const { ok, message } = evaluate(output, result.exitCode);
  if (ok) {
    console.log(message);
  } else {
    console.error(`d1-guard: ${message}`);
    process.exit(1);
  }
}
