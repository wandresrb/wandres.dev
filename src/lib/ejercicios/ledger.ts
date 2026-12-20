import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "prettier";
import { hechosDe, type Hechos } from "./hechos";
import { leerRunners } from "./version";

export type Entrada = Hechos & { registrada: string };
export type Ledger = Record<string, Entrada>;

export const LEDGER = join(
  import.meta.dirname,
  "../../curriculum/versiones.json",
);
const CURRICULO = join(import.meta.dirname, "../../curriculum");

export function leerLedger(ruta = LEDGER): Ledger {
  return existsSync(ruta)
    ? (JSON.parse(readFileSync(ruta, "utf8")) as Ledger)
    : {};
}

export function sinRegistro({ registrada: _, ...hechos }: Entrada): Hechos {
  return hechos;
}

export function ejerciciosVigentes(curriculo = CURRICULO) {
  const runners = leerRunners(curriculo);
  const base = join(curriculo, "exercises");
  return readdirSync(base, { withFileTypes: true })
    .filter(
      (d) => d.isDirectory() && existsSync(join(base, d.name, "problema.yaml")),
    )
    .map((d) => d.name)
    .sort()
    .map((id) => ({ id, ...hechosDe(join(base, id), id, runners) }));
}

const ordenar = (valor: unknown): unknown =>
  Array.isArray(valor)
    ? valor.map(ordenar)
    : valor && typeof valor === "object"
      ? Object.fromEntries(
          Object.entries(valor)
            .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
            .map(([k, v]) => [k, ordenar(v)]),
        )
      : valor;

export const serializar = (ledger: Ledger) =>
  format(JSON.stringify(ordenar(ledger)), { parser: "json" });

export function diferencias(ledger: Ledger, vigentes = ejerciciosVigentes()) {
  const faltan: string[] = [];
  const cambian: string[] = [];
  for (const { id, version, hechos } of vigentes) {
    const previa = ledger[version];
    if (!previa) faltan.push(`${id} ${version}`);
    else if (
      JSON.stringify(ordenar(sinRegistro(previa))) !==
      JSON.stringify(ordenar(hechos))
    )
      cambian.push(`${id} ${version}`);
  }
  return { faltan, cambian };
}

export function violaciones(base: Ledger, actual: Ledger): string[] {
  const errores: string[] = [];
  for (const [hash, entrada] of Object.entries(base)) {
    const ahora = actual[hash];
    if (!ahora) errores.push(`${hash}: la entrada se borró`);
    else if (
      JSON.stringify(ordenar(ahora)) !== JSON.stringify(ordenar(entrada))
    )
      errores.push(`${hash}: la entrada cambió`);
  }
  return errores;
}

export function invalidacionesDelLedger(ledger: Ledger) {
  const declaradas = new Map<
    string,
    {
      problema: string;
      parte: string;
      hash: string;
      motivo: string;
      desde: string;
    }
  >();
  for (const entrada of Object.values(ledger))
    for (const i of entrada.invalida) {
      const clave = `${entrada.problema}\0${i.parte}\0${i.hash}`;
      const previa = declaradas.get(clave);
      if (!previa || entrada.registrada < previa.desde)
        declaradas.set(clave, {
          problema: entrada.problema,
          parte: i.parte,
          hash: i.hash,
          motivo: i.motivo,
          desde: entrada.registrada,
        });
    }
  return [...declaradas.values()];
}
