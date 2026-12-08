import { describe, expect, it } from "bun:test";
import {
  CLAVES,
  INDICE,
  guionEjemplo,
  guionEspacio,
  guionFuncion,
  guionGarantia,
  guionModelo,
  guionProblema,
  guionSucio,
  guionUltima,
} from "./indices-aprendidos-guiones";
import {
  guionAntes,
  guionHoy,
  guionLlevar,
  guionMedida,
  medirDudas,
} from "./indices-aprendidos-guiones-cierre";
import {
  CORTAS,
  ePorForma,
  guionFormas,
  guionInsercion,
  guionRompe,
  guionSalidas,
  guionTramos,
  pasoForma,
} from "./indices-aprendidos-guiones-rompe";
import type { PasoR } from "./indices-aprendidos-foto";
import {
  correrBusqueda,
  interpretar,
  logrosDe,
  pasoDe,
} from "./indices-aprendidos-libre";
import { guionMano } from "./indices-aprendidos-mano";
import { FORMAS } from "./indices-aprendidos-medidas";

const GUIONES: Record<string, () => PasoR[]> = {
  guionProblema,
  guionFuncion,
  guionModelo,
  guionGarantia,
  guionUltima,
  guionEjemplo,
  guionSucio,
  guionEspacio,
  guionRompe,
  guionFormas,
  guionTramos,
  guionInsercion,
  guionSalidas,
  guionAntes,
  guionHoy,
  guionLlevar,
  guionMano,
  medidaUniforme: () => guionMedida("uniforme"),
  medidaExponencial: () => guionMedida("exponencial"),
  medidaHueco: () => guionMedida("hueco"),
  medidaEscalones: () => guionMedida("escalones"),
};

describe("guiones", () => {
  for (const [nombre, guion] of Object.entries(GUIONES))
    it(`${nombre} sale entero, sin números rotos`, () => {
      const pasos = guion();
      expect(pasos.length).toBeGreaterThan(0);
      for (const p of pasos) {
        expect(p.texto).not.toMatch(/NaN|undefined|Infinity/);
        expect(p.codigo?.length ?? 0).toBeGreaterThan(0);
        const q = p.predice;
        if (q?.opciones) {
          expect(q.opciones.map((o) => o.valor)).toContain(q.respuesta);
          const valores = q.opciones.map((o) => o.valor);
          expect(new Set(valores).size).toBe(valores.length);
        }
      }
    });

  it("la pregunta nunca es el primer paso: hay un escenario que mirar", () => {
    for (const guion of Object.values(GUIONES)) {
      expect(guion()[0]!.predice).toBeUndefined();
    }
  });

  it("la franja de la clase contiene las claves, medida de verdad", () => {
    expect(INDICE.e).toBe(2);
    expect(INDICE.medicion.difs.every((d) => Math.abs(d) <= INDICE.e)).toBe(
      true,
    );
  });

  it("las claves juntas hacen más daño que repartidas", () => {
    const m = medirDudas();
    expect(m.juntas).toBeGreaterThan(m.repartidas);
    expect(m.deriva).toBeGreaterThan(INDICE.e);
  });

  it("cada forma de 24 claves está ordenada y sin repetidas", () => {
    for (const { valor } of FORMAS) {
      const c = CORTAS[valor];
      expect(c).toHaveLength(24);
      for (let i = 1; i < 24; i++) expect(c[i]!).toBeGreaterThan(c[i - 1]!);
      expect(pasoForma(valor).texto).toContain("Ventana");
    }
    expect(ePorForma("uniforme")).toBeLessThan(ePorForma("exponencial"));
  });
});

describe("capítulo libre", () => {
  const base = { claves: CLAVES, eps: null, sinVentana: false };

  it("lee claves, las ordena y quita repetidas", () => {
    expect(interpretar("30, 10 20,10")).toEqual([10, 20, 30]);
    expect(interpretar("3")).toBeNull();
    expect(interpretar("a, 2")).toBeNull();
    expect(interpretar("1, 99999")).toBeNull();
  });

  it("todo paso de una búsqueda trae su código", () => {
    for (const k of [...CLAVES, 100])
      for (const p of correrBusqueda({ ...base, sinVentana: true }, k).pasos)
        expect(p.codigo?.length ?? 0).toBeGreaterThan(0);
  });

  it("encuentra una clave con la ventana", () => {
    const c = correrBusqueda(base, 262);
    expect(c.fallo).toBe(false);
    expect(c.pasos.at(-1)!.texto).toContain("posición");
  });

  it("sin ventana falla con una clave que sí está", () => {
    const fallos = CLAVES.filter(
      (k) => correrBusqueda({ ...base, sinVentana: true }, k).fallo,
    );
    expect(fallos.length).toBeGreaterThan(0);
    const c = correrBusqueda({ ...base, sinVentana: true }, fallos[0]!);
    expect(logrosDe({ ...base, sinVentana: true }, c)).toContain("error");
  });

  it("por tramos nunca falla, y marca el reto de partir", () => {
    const e = { claves: CORTAS.exponencial, eps: 1, sinVentana: false };
    for (const k of CORTAS.exponencial)
      expect(correrBusqueda(e, k).fallo).toBe(false);
    expect(logrosDe(e)).toContain("tramos");
    expect(pasoDe(e).foto?.tramos?.length).toBeGreaterThan(2);
  });

  it("marca buscar una clave ausente", () => {
    expect(logrosDe(base, correrBusqueda(base, 100))).toContain("ausente");
  });
});
