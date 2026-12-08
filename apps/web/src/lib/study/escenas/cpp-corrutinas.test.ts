import { expect, test } from "bun:test";
import {
  CAPITULOS_CORRUTINA,
  Programa,
  logrosGenerador,
  type CapituloCorrutina,
} from "./cpp-corrutinas";

test("the frame outlives the call, and the stack comes and goes", () => {
  const p = new Programa(2);
  expect(p.s.pila.length).toBe(1);
  expect(p.s.marcos[0]!.vivo).toBe(true);
  p.siguiente();
  expect(p.s.pila.length).toBe(1);
  expect(p.s.marcos[0]!.campos.find((c) => c.nombre === "i")?.valor).toBe("0");
  p.siguiente();
  expect(p.s.marcos[0]!.campos.find((c) => c.nombre === "i")?.valor).toBe("1");
});

test("the bench marks the run", () => {
  const p = new Programa(2);
  p.siguiente();
  p.recibe();
  p.destruir();
  expect(logrosGenerador(p)).toEqual(["mitad"]);
  const q = new Programa(2);
  while (q.siguiente()) q.recibe();
  expect(logrosGenerador(q)).toEqual(["dos", "final"]);
});

test("a class remembers in its fields, not on the stack", () => {
  const pasos = CAPITULOS_CORRUTINA["a-mano"]();
  expect(pasos.find((p) => p.predice)!.predice!.respuesta).toBe("sigue");
  const final = pasos.at(-1)!.foto.pila;
  expect(final.length).toBe(1);
  expect(final[0]!.cajas.at(-1)!.valor).toBe('"mundo"');
});

test("every question has its answer among the options", () => {
  for (const c of Object.keys(CAPITULOS_CORRUTINA) as CapituloCorrutina[]) {
    const pasos = CAPITULOS_CORRUTINA[c]();
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        `${c}: ${p.pregunta}`,
      ).toContain(p.respuesta);
    for (const p of pasos)
      for (const l of p.lineas) expect(l, c).toBeLessThan(p.codigo!.length);
  }
});
