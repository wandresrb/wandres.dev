import { describe, expect, test } from "bun:test";
import {
  guionCifras,
  guionIngenua,
  guionModulo,
  guionMover,
  guionPolinomio,
  guionPorque,
} from "./rodante-guiones";
import {
  guionAdversario,
  guionColisiones,
  guionCosto,
  guionElegir,
  guionResumen,
  guionRompe,
  guionTrozos,
  pasoAtaque,
  pasoElegir,
} from "./rodante-medidas";
import {
  guionPrefijos,
  guionRepetida,
  guionSubcadenas,
  pasoRango,
} from "./rodante-prefijos";
import { guionColision, guionRabin, pasosRabin } from "./rodante-rabin";

const GUIONES = {
  guionIngenua,
  guionCifras,
  guionPolinomio,
  guionMover,
  guionPorque,
  guionModulo,
  guionRabin,
  guionColision,
  guionColisiones,
  guionCosto,
  guionAdversario,
  guionPrefijos,
  guionSubcadenas,
  guionRepetida,
  guionTrozos,
  guionElegir,
  guionRompe,
  guionResumen,
};

const numero = (p: { numero?: { cifras: readonly { c: string }[] } }) =>
  p.numero?.cifras.map((c) => c.c).join("");

describe("guiones", () => {
  for (const [nombre, guion] of Object.entries(GUIONES))
    test(`${nombre}: cada pregunta se puede responder`, () => {
      const pasos = guion();
      expect(pasos.length).toBeGreaterThan(2);
      for (const p of pasos) {
        expect(p.codigo.length).toBeGreaterThan(0);
        if (p.predice?.opciones)
          expect(p.predice.opciones.map((o) => o.valor)).toContain(
            p.predice.respuesta,
          );
      }
      expect(pasos.at(-1)!.predice).toBeUndefined();
    });

  test("la búsqueda ingenua llega a 28 en el caso malo", () => {
    expect(guionIngenua().some((p) => numero(p) === "28")).toBe(true);
  });

  test("mover la ventana nunca relee letras y da cada valor real", () => {
    const pasos = guionMover();
    expect(pasos.map(numero)).toContain("234");
    expect(pasos.map(numero)).toContain("343");
    for (const p of pasos)
      expect(p.datos?.find((d) => d.nombre === "releídas")?.valor).toBe("0");
  });

  test("el ejemplo con módulo pasa por los hashes del tema", () => {
    const vistos = guionModulo().map(numero);
    for (const v of ["6", "11", "0"]) expect(vistos).toContain(v);
  });

  test("Rabin-Karp cuenta las letras y halla el patrón", () => {
    const fin = pasosRabin("31415", "415", 10, 1_000_000_007).at(-1)!;
    expect(fin.datos?.find((d) => d.nombre === "encontrada en")?.valor).toBe(
      "2",
    );
  });

  test("el interruptor anuncia una coincidencia falsa", () => {
    const fin = guionColision(true).at(-1)!;
    expect(fin.datos?.find((d) => d.nombre === "anunciada en")?.valor).toBe(
      "1, 4",
    );
    expect(
      guionColision(false)
        .at(-1)!
        .datos?.find((d) => d.nombre === "encontrada en")?.valor,
    ).toBe("4");
  });

  test("las colisiones medidas se acercan a lo esperado", () => {
    const m = guionColisiones()[0]!.medida!;
    m.series[0]!.valores.forEach((v, k) => {
      const esperado = m.series[1]!.valores[k]!;
      expect(Math.abs(v! - esperado)).toBeLessThan(0.3 * esperado);
    });
  });

  test("el ataque cae con otra base", () => {
    const [, combinados] = guionAdversario();
    expect(new Set(combinados!.filas!.map((f) => f.valor)).size).toBe(1);
    expect(new Set(pasoAtaque(50021).filas!.map((f) => f.valor)).size).toBe(8);
  });

  test("el rango de la tabla es el del ejemplo", () => {
    expect(numero(pasoRango("31415", 10, 1, 3))).toBe("14");
  });

  test("elegir mal hace chocar a las palabras", () => {
    expect(
      pasoElegir(256, 256).filas!.filter((f) => f.tono === "mal").length,
    ).toBeGreaterThan(3);
    expect(
      pasoElegir(257, 1_000_003).filas!.filter((f) => f.tono === "mal"),
    ).toHaveLength(0);
  });

  test("los cortes por contenido envían casi nada", () => {
    const [, fijos, , contenido] = guionTrozos();
    const enviar = (p: typeof fijos) =>
      p!.bloques!.at(-1)!.trozos.filter((t) => t.nuevo).length;
    expect(enviar(fijos)).toBeGreaterThan(5);
    expect(enviar(contenido)).toBeLessThanOrEqual(2);
  });
});
