import { expect, test } from "bun:test";
import {
  CAPITULOS_AWAITER,
  CAPITULOS_ESPERA,
  CAPITULOS_PLAN,
  correrPlan,
  logrosPlan,
  type CapituloAwaiter,
} from "./cpp-planificador";

test("every question has its answer among the options", () => {
  const todos = [
    ...(Object.keys(CAPITULOS_AWAITER) as CapituloAwaiter[]).map((c) =>
      CAPITULOS_AWAITER[c](),
    ),
    CAPITULOS_PLAN.dueno(),
    CAPITULOS_PLAN.ceder(),
    CAPITULOS_PLAN.listo(),
    CAPITULOS_ESPERA.bloquear(),
  ];
  for (const pasos of todos) {
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length).toBe(1);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        p.pregunta,
      ).toContain(p.respuesta);
  }
});

test("the bench marks the run", () => {
  const o = { a: 2, b: 3, ready: false };
  expect(logrosPlan(o, correrPlan(o).impreso)).toEqual(["alterna", "distinta"]);
});

test("the task is not the owner: the scheduler destroys the frame", () => {
  const pasos = CAPITULOS_PLAN.dueno();
  const marcos = (k: number) =>
    pasos[k]!.foto.cuentas.find((c) => c.nombre === "marcos vivos")!.valor;
  expect(pasos[1]!.predice!.respuesta).toBe("sigue");
  expect(marcos(2)).toBe("1");
  expect(marcos(pasos.length - 1)).toBe("0");
  expect(pasos.at(-1)!.foto.salida).toEqual(["a1"]);
});
