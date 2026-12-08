import { expect, test } from "bun:test";
import { CAPITULOS_CANALES, probarCanal } from "./cpp-canales";
import {
  CAPITULOS_DONDE,
  CAPITULOS_TODOS,
  probarLugares,
  probarTodos,
} from "./cpp-donde";
import { distribuirFichas } from "./cpp-fichas";
import type { Capitulo } from "./cpp-mesa";
import { CAPITULOS_SENDERS, Mando, entrega, jugarMando } from "./cpp-senders";

test("sync_wait hands over each channel as the topic says", () => {
  expect(entrega({ canal: "valor", v: 42 })).toContain("42");
  expect(entrega({ canal: "error", e: "x" })).toBe("lanza una excepción");
  expect(entrega({ canal: "parada" })).toBe("optional vacío");
});

test("the free chapters reach their goals", () => {
  const c = new Mando();
  jugarMando(c, "describir");
  expect(jugarMando(c, "conectar").logros.has("nada")).toBe(true);
  expect(c.salida).toEqual([]);
  expect(jugarMando(c, "arrancar").logros.has("corrio")).toBe(true);
  expect(jugarMando(c, "arrancar").logros.size).toBe(0);
  jugarMando(c, "conectar");
  expect(jugarMando(c, "arrancar").logros.has("dos")).toBe(true);
  expect(c.salida).toEqual(["dobla 2", "dobla 2"]);

  expect(probarCanal("lanza", "upon_error").logros.has("recoge")).toBe(true);
  expect(probarCanal("parada", "upon_error").logros.has("vacio")).toBe(true);
  expect(probarCanal("lanza", "nada").logros.has("lanza")).toBe(true);
  expect(probarCanal("parada", "upon_stopped").logros.size).toBe(0);

  expect(probarLugares("cpu", "red").logros.has("dos")).toBe(true);
  expect(probarLugares("red", "red").logros.has("uno")).toBe(true);
  expect(probarTodos("a", false).logros.has("espera")).toBe(true);
  expect(probarTodos("b", true).logros.has("para")).toBe(true);
  expect(probarTodos("nadie", true).logros.has("valores")).toBe(true);
});

const FICHAS: Record<string, () => Capitulo> = {
  ...CAPITULOS_SENDERS,
  ...CAPITULOS_DONDE,
  ...CAPITULOS_TODOS,
};

test("every chapter asks, answers and fits a phone", () => {
  for (const [nombre, f] of Object.entries(FICHAS)) {
    const { pasos } = f();
    expect(
      pasos.some((p) => p.predice),
      nombre,
    ).toBe(true);
    pasos.forEach((p, k) => {
      expect(p.texto, `${nombre} ${k}`).not.toBe("");
      if (p.predice)
        expect(
          p.predice.opciones.map((o) => o.id),
          nombre,
        ).toContain(p.predice.respuesta);
      const mapa = distribuirFichas(p.foto, true);
      for (const r of mapa.fichas.values())
        expect(r.x + r.w, nombre).toBeLessThanOrEqual(mapa.ancho);
    });
  }
  for (const [nombre, f] of Object.entries(CAPITULOS_CANALES)) {
    const pasos = f();
    expect(
      pasos.some((p) => p.predice),
      nombre,
    ).toBe(true);
    pasos.forEach((p, k) => {
      expect(p.texto, `${nombre} ${k}`).not.toBe("");
      if (p.predice)
        expect(p.predice.opciones.map((o) => o.id)).toContain(
          p.predice.respuesta,
        );
    });
  }
});
