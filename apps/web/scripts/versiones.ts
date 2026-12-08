import { readFileSync, writeFileSync } from "node:fs";
import {
  diferencias,
  ejerciciosVigentes,
  LEDGER,
  leerLedger,
  serializar,
  violaciones,
  type Ledger,
} from "../src/lib/ejercicios/ledger";

export function erroresDeInvalida(
  ledger: Ledger,
  vigentes = ejerciciosVigentes(),
): string[] {
  const errores: string[] = [];
  for (const { id, version, hechos } of vigentes)
    for (const i of hechos.invalida) {
      const anterior = Object.entries(ledger).some(
        ([hash, e]) =>
          hash !== version && e.problema === id && e.partes[i.parte] === i.hash,
      );
      if (!anterior)
        errores.push(
          `${id}: invalida ${i.parte} ${i.hash} no es parte de ninguna versión anterior del ledger`,
        );
    }
  return errores;
}

export function ledgerEnBase(base: string): Ledger {
  const r = Bun.spawnSync([
    "git",
    "show",
    `${base}:./src/curriculum/versiones.json`,
  ]);
  return r.exitCode === 0 ? (JSON.parse(r.stdout.toString()) as Ledger) : {};
}

export function añadir(
  ledger: Ledger,
  vigentes = ejerciciosVigentes(),
  ahora = new Date(),
) {
  const registrada = ahora.toISOString().slice(0, 19) + "Z";
  const nuevo: Ledger = { ...ledger };
  for (const { version, hechos } of vigentes)
    if (!nuevo[version]) nuevo[version] = { ...hechos, registrada };
  return nuevo;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const baseIdx = args.indexOf("--base");
  if (baseIdx >= 0) {
    const base =
      args[baseIdx + 1] ?? process.env.CI_MERGE_REQUEST_DIFF_BASE_SHA;
    if (!base) {
      console.error("versiones: falta la base del diff");
      process.exit(1);
    }
    const errores = violaciones(ledgerEnBase(base), leerLedger());
    for (const e of errores) console.error(e);
    console.log(
      errores.length ? `${errores.length} fallos` : "versiones: sin fallos",
    );
    process.exit(errores.length ? 1 : 0);
  }
  const ledger = leerLedger();
  const vigentes = ejerciciosVigentes();
  if (args.includes("--check")) {
    const { faltan, cambian } = diferencias(ledger, vigentes);
    const errores = erroresDeInvalida(ledger, vigentes);
    for (const f of faltan) console.error(`falta en el ledger: ${f}`);
    for (const c of cambian) console.error(`la entrada cambiaría: ${c}`);
    for (const e of errores) console.error(e);
    if (faltan.length || cambian.length || errores.length) {
      console.error("versiones.json: bun scripts/versiones.ts");
      process.exit(1);
    }
    const texto = await serializar(ledger);
    if (readFileSync(LEDGER, "utf8") !== texto) {
      console.error(
        "versiones.json no está en formato canónico: bun scripts/versiones.ts",
      );
      process.exit(1);
    }
  } else {
    const { cambian } = diferencias(ledger, vigentes);
    if (cambian.length) {
      for (const c of cambian) console.error(`la entrada cambiaría: ${c}`);
      process.exit(1);
    }
    const errores = erroresDeInvalida(añadir(ledger, vigentes), vigentes);
    if (errores.length) {
      for (const e of errores) console.error(e);
      process.exit(1);
    }
    writeFileSync(LEDGER, await serializar(añadir(ledger, vigentes)));
  }
}
