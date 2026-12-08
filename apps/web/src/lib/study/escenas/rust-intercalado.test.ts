import { describe, expect, test } from "bun:test";
import {
  alAzar,
  avanzar,
  bloqueo,
  inicial,
  listos,
  terminado,
  veredicto,
  type Escenario,
  type Estado,
} from "./rust-intercalado";

const clonar = (nombre: string) => ({
  nombre,
  pasos: [
    { codigo: "let n = cuenta.get();", op: { lee: "cuenta", en: "n" } },
    {
      codigo: "cuenta.set(n + 1);",
      op: { escribe: "cuenta", desde: "n", mas: 1 },
    },
  ],
});

const rc: Escenario = {
  hilos: [clonar("A"), clonar("B")],
  valores: { cuenta: 1 },
  espera: { variable: "cuenta", valor: 3 },
};

const conCandado = (nombre: string) => ({
  nombre,
  pasos: [
    { codigo: "lock", op: { toma: "m" } },
    { codigo: "let n = *g;", op: { lee: "visitas", en: "n" } },
    { codigo: "*g = n + 1;", op: { escribe: "visitas", desde: "n", mas: 1 } },
    { codigo: "drop(g);", op: { suelta: "m" } },
  ],
});

const mutex: Escenario = {
  hilos: [conCandado("A"), conCandado("B")],
  valores: { visitas: 0 },
  espera: { variable: "visitas", valor: 2 },
};

const correr = (e: Escenario, orden: number[]): Estado =>
  orden.reduce((s, h) => avanzar(e, s, h), inicial(e));

describe("rust-intercalado", () => {
  test("uno detrás de otro no pierde nada", () => {
    const s = correr(rc, [0, 0, 1, 1]);
    expect(terminado(rc, s)).toBe(true);
    expect(s.valores.cuenta).toBe(3);
    expect(veredicto(rc, s)?.tipo).toBe("bien");
    expect(s.eventos.some((e) => e.pisa)).toBe(false);
  });

  test("leer los dos antes de escribir pierde una suma", () => {
    const s = correr(rc, [0, 1, 0, 1]);
    expect(s.valores.cuenta).toBe(2);
    const v = veredicto(rc, s);
    expect(v?.tipo).toBe("perdida");
    expect(s.eventos.at(-1)?.pisa).toBe(true);
    expect(s.eventos.at(-1)?.texto).toContain("encima del 2 que escribió A");
  });

  test("el candado hace esperar al otro hilo", () => {
    const s = correr(mutex, [0]);
    expect(bloqueo(mutex, s, 1)).toBe("espera el candado: lo tiene A");
    expect(listos(mutex, s)).toEqual([0]);
    expect(avanzar(mutex, s, 1)).toBe(s);
  });

  test("con el candado ningún orden pierde una suma", () => {
    for (let k = 0; k < 200; k++) {
      let x = k * 7919 + 1;
      const azar = () => {
        x = (x * 48271) % 2147483647;
        return x / 2147483647;
      };
      const s = alAzar(mutex, inicial(mutex), azar);
      expect(s.valores.visitas).toBe(2);
    }
  });

  test("un candado en cada acceso no alcanza", () => {
    const partido = (nombre: string) => ({
      nombre,
      pasos: [
        { codigo: "lee", op: { lee: "v", en: "n", candado: "m" } },
        {
          codigo: "escribe",
          op: { escribe: "v", desde: "n", mas: 1, candado: "m" },
        },
      ],
    });
    const e: Escenario = {
      hilos: [partido("A"), partido("B")],
      valores: { v: 0 },
      espera: { variable: "v", valor: 2 },
    };
    const s = correr(e, [0, 1, 0, 1]);
    expect(s.valores.v).toBe(1);
    expect(s.eventos[0]?.texto).toBe("A toma el candado, lee v: 0 y lo suelta");
  });

  test("una suma atómica nunca pisa", () => {
    const atomico = (nombre: string) => ({
      nombre,
      pasos: [{ codigo: "fetch_add", op: { escribe: "cuenta", mas: 1 } }],
    });
    const e: Escenario = {
      hilos: [atomico("A"), atomico("B")],
      valores: { cuenta: 1 },
      espera: { variable: "cuenta", valor: 3 },
    };
    expect(correr(e, [1, 0]).valores.cuenta).toBe(3);
  });

  test("si todos esperan, el veredicto dice que está atascado", () => {
    const e: Escenario = {
      hilos: [
        {
          nombre: "A",
          pasos: [
            { codigo: "", op: { toma: "x" } },
            { codigo: "", op: { toma: "y" } },
          ],
        },
        {
          nombre: "B",
          pasos: [
            { codigo: "", op: { toma: "y" } },
            { codigo: "", op: { toma: "x" } },
          ],
        },
      ],
      valores: {},
      espera: { variable: "v", valor: 0 },
    };
    const s = correr(e, [0, 1]);
    expect(veredicto(e, s)?.tipo).toBe("atascado");
  });
});
