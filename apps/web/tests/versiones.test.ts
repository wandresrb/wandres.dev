import { describe, expect, test } from "bun:test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  diferencias,
  ejerciciosVigentes,
  leerLedger,
  violaciones,
  type Ledger,
} from "../src/lib/ejercicios/ledger";
import { tituloDe } from "../src/lib/ejercicios/hechos";
import { añadir, erroresDeInvalida } from "../scripts/versiones";

const vigentes = ejerciciosVigentes();
const ledger = leerLedger();

describe("versiones.json", () => {
  test("tiene la versión vigente de cada ejercicio y ninguna entrada cambiaría", () => {
    expect(diferencias(ledger, vigentes)).toEqual({ faltan: [], cambian: [] });
    expect(erroresDeInvalida(ledger, vigentes)).toEqual([]);
  });

  test("añadir solo agrega las que faltan", () => {
    const sin = Object.fromEntries(Object.entries(ledger).slice(1));
    const agregado = añadir(sin, vigentes, new Date("2030-01-01T00:00:00Z"));
    const [hash] = Object.keys(ledger);
    expect(Object.keys(agregado).length).toBe(Object.keys(ledger).length);
    expect(agregado[hash!]!.registrada).toBe("2030-01-01T00:00:00Z");
    expect(añadir(ledger, vigentes)).toEqual(ledger);
  });

  test("el título es la primera línea # fuera de bloques de código", () => {
    expect(tituloDe("```sh\n# no\n```\n# El título\n")).toBe("El título");
    expect(tituloDe("## no\n")).toBeUndefined();
  });
});

describe("guarda de solo agregar", () => {
  const base: Ledger = { a: ledger[Object.keys(ledger)[0]!]! };

  test("agregar pasa", () => {
    expect(violaciones(base, { ...ledger, ...base })).toEqual([]);
  });
  test("borrar falla", () => {
    expect(violaciones(base, {})).toEqual(["a: la entrada se borró"]);
  });
  test("cambiar falla", () => {
    expect(violaciones(base, { a: { ...base.a!, tipo: "completo" } })).toEqual([
      "a: la entrada cambió",
    ]);
  });
  test("lee un archivo inexistente como vacío", () => {
    const dir = mkdtempSync(join(tmpdir(), "versiones-"));
    expect(leerLedger(join(dir, "no.json"))).toEqual({});
    writeFileSync(join(dir, "v.json"), "{}");
    expect(leerLedger(join(dir, "v.json"))).toEqual({});
  });
});

describe("invalida contra el ledger", () => {
  test("exige una parte de una versión anterior del mismo problema", () => {
    const { id, version, hechos } = vigentes[0]!;
    const otra = "9".repeat(64);
    const previa: Ledger = {
      ...ledger,
      [otra]: {
        ...ledger[version]!,
        partes: {
          ...ledger[version]!.partes,
          "casos-publicos": "d".repeat(64),
        },
      },
    };
    const con = (hash: string) => [
      {
        id,
        version,
        hechos: {
          ...hechos,
          invalida: [
            { hash, motivo: "casos-incompletos", parte: "casos-publicos" },
          ],
        },
      },
    ];
    expect(erroresDeInvalida(previa, con("d".repeat(64)))).toEqual([]);
    expect(erroresDeInvalida(previa, con("e".repeat(64)))).toHaveLength(1);
    expect(
      erroresDeInvalida(previa, con(hechos.partes["casos-publicos"]!)),
    ).toHaveLength(1);
  });
});
