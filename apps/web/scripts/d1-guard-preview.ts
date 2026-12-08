import { $ } from "bun";
import { pending } from "./d1-guard";

export function previewDecision(
  branch: string | undefined,
  output: string,
  exitCode: number,
): { ok: boolean; message: string } {
  const pendientes = pending(output, exitCode);
  if (pendientes === null) {
    return {
      ok: false,
      message: `no pude leer las migraciones pendientes de staging (wrangler salió con ${exitCode}):\n${output.trim()}`,
    };
  }
  if (pendientes.length === 0) {
    return { ok: true, message: "Sin migraciones pendientes en staging." };
  }
  return {
    ok: false,
    message: `la rama ${branch || "(sin GITHUB_REF_NAME)"} trae migraciones que staging aún no tiene: ${pendientes.join(", ")}. Solo \`main\` migra la D1 de staging, que comparten todas las vistas previas; prueba la migración en local (\`bun run dev\`) y se aplicará en staging al mergear.`,
  };
}

if (import.meta.main) {
  const [config, ...bindings] = process.argv.slice(2);
  if (!config || bindings.length === 0) {
    console.error("uso: bun d1-guard-preview.ts <config> <BINDING>...");
    process.exit(1);
  }
  const branch = process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME;
  for (const binding of bindings) {
    if (branch === "main") {
      await $`bunx wrangler d1 migrations apply ${binding} --remote --config ${config}`;
      continue;
    }
    const result =
      await $`bunx wrangler d1 migrations list ${binding} --remote --config ${config}`
        .nothrow()
        .quiet();
    const output = `${result.stdout.toString()}${result.stderr.toString()}`;
    const { ok, message } = previewDecision(branch, output, result.exitCode);
    if (ok) {
      console.log(`${binding}: ${message}`);
    } else {
      console.error(`d1-guard-preview (${binding}): ${message}`);
      process.exit(1);
    }
  }
}
