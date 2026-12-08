import { describe, expect, test } from "bun:test";
import type { PasoB } from "./b-tree-foto";
import {
  guionAnchos,
  guionBuscar,
  guionCuenta,
  guionNiveles,
  guionPartes,
  guionProblema,
} from "./b-tree-guiones";
import {
  guionBorrar,
  guionCascada,
  guionInsertar,
  guionSecuencia,
} from "./b-tree-guiones-crecer";
import {
  guionApagon,
  guionMas,
  guionRango,
  guionRompe,
} from "./b-tree-guiones-mas";
import type { PasoLsm } from "./lsm-foto";
import {
  guionCompactar,
  guionEscribir,
  guionLapida,
  guionLeer,
  guionRegistro,
  guionSecuencial,
  guionTemprana,
} from "./lsm-guiones";
import {
  guionAtasco,
  guionCarga,
  guionCostos,
  guionElegir,
  guionLlevar,
  guionUsos,
  guionVolumen,
} from "./lsm-guiones-costos";

const B: Record<string, () => PasoB[]> = {
  guionAnchos,
  guionBuscar,
  guionCuenta,
  guionPartes,
  guionProblema,
  guionBorrar,
  guionCascada,
  guionInsertar,
  guionSecuencia,
  guionMas,
  guionRompe,
  guionNiveles: () => guionNiveles(100),
  guionRango: () => guionRango(20, 60),
  guionApagon: () => guionApagon(false),
  guionApagonRegistro: () => guionApagon(true),
};

const L: Record<string, () => PasoLsm[]> = {
  guionCompactar,
  guionEscribir,
  guionLapida,
  guionLeer,
  guionRegistro,
  guionSecuencial,
  guionAtasco,
  guionCarga,
  guionCostos,
  guionElegir,
  guionLlevar,
  guionUsos,
  guionVolumen,
  guionTemprana: () => guionTemprana(false),
  guionTempranaError: () => guionTemprana(true),
};

const visible = (p: PasoB | PasoLsm) =>
  Boolean(
    p.foto ||
    p.tira ||
    p.tabla ||
    p.filas ||
    p.tarjetas ||
    ("pagina" in p && p.pagina) ||
    ("torres" in p && p.torres) ||
    ("medida" in p && p.medida) ||
    ("costos" in p && p.costos),
  );

describe("cada guion", () => {
  for (const [nombre, guion] of Object.entries({ ...B, ...L })) {
    test(`${nombre}: cada paso dice algo, dibuja algo y da pseudocódigo`, () => {
      const pasos = guion();
      expect(pasos.length).toBeGreaterThan(0);
      for (const p of pasos) {
        expect(p.texto.length).toBeGreaterThan(0);
        expect(visible(p)).toBe(true);
        expect(p.codigo?.length ?? 0).toBeGreaterThan(0);
        expect(/undefined|NaN/.test(p.texto)).toBe(false);
        const q = p.predice;
        if (q?.opciones)
          expect(q.opciones.map((o) => o.valor)).toContain(q.respuesta);
      }
    });
  }

  test("nunca pregunta en el último paso de un capítulo con barra", () => {
    for (const guion of Object.values({ ...B, ...L }))
      expect(guion().at(-1)!.predice).toBeUndefined();
  });

  test("una pregunta sobre el tablero tiene dónde responderse", () => {
    for (const guion of Object.values(B))
      for (const p of guion()) {
        if (!p.predice || p.predice.opciones) continue;
        const b = p.foto!.bloques;
        const tocable =
          b.some((x) => x.elegible && x.id === p.predice!.respuesta) ||
          b.some((x) =>
            x.claves.some(
              (c) => c.elegible && c.valor === p.predice!.respuesta,
            ),
          );
        expect(tocable).toBe(true);
      }
    for (const guion of Object.values(L))
      for (const p of guion()) {
        if (!p.predice || p.predice.opciones) continue;
        const filas = p.foto!.filas;
        const r = p.predice.respuesta;
        expect(filas.some((f) => f.elegible && f.id === r)).toBe(true);
      }
  });

  test("el contador de lecturas nunca baja dentro de una búsqueda", () => {
    const pasos = guionBuscar();
    let previo = 0;
    for (const p of pasos) {
      if (p.lecturas === 0) previo = 0;
      expect(p.lecturas ?? previo).toBeGreaterThanOrEqual(previo);
      previo = p.lecturas ?? previo;
    }
  });

  test("con registro no se pierde nada, sin registro sí", () => {
    const dato = (p: PasoB[]) =>
      p.at(-1)!.datos!.find((d) => d.nombre === "claves perdidas")!.valor;
    expect(dato(guionApagon(false))).toBe("2");
    expect(dato(guionApagon(true))).toBe("0");
  });

  test("tirar la lápida antes de tiempo cambia la respuesta", () => {
    const dato = (p: PasoLsm[]) => p.at(-1)!.datos![0]!.valor;
    expect(dato(guionTemprana(false))).toBe("no está");
    expect(dato(guionTemprana(true))).toBe("1");
  });
});
