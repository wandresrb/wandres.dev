import { describe, expect, test } from "bun:test";
import { altoCeldas, distribuirCeldas, nivelesDe } from "./cpp-celdas";
import {
  CAPITULOS,
  COMPARACIONES,
  escriturasCompactar,
  escriturasUnoAUno,
  JUGADORES,
  ORDENADOS,
  PUNTOS,
  TRAS,
  antesJugador,
  cota,
  pasosCotas,
  pasosAcumular,
  pasosDestino,
  pasosEstable,
  pasosEstricto,
  pasosPagar,
  pasosBuscar,
  pasosQuitar,
  pasosRango,
  pasosUnico,
  probar,
  type CapituloGuiado,
} from "./cpp-iteradores";

const valores = (f: ReturnType<typeof pasosRango>[number]["foto"]) =>
  f.tiras[0]!.celdas.map((c) => Number(c.valor));

describe("el modelo contra clang", () => {
  test("find returns the position, or the end", () => {
    const f = pasosBuscar();
    const marcas = f
      .filter((p) => !p.predice && p.texto.includes("devuelve"))
      .map(
        (p) => p.foto.tiras[0]!.marcas.find((m) => m.nombre === "inicio")?.pos,
      );
    expect(marcas).toEqual([2, 5]);
  });

  test("the bounds land where they did", () => {
    expect(cota("lower_bound", ORDENADOS, 60)).toBe(2);
    expect(cota("upper_bound", ORDENADOS, 80)).toBe(5);
    expect(pasosCotas().at(-1)!.foto.cuentas[0]!.valor).toBe("3");
    const o = [10, 20, 20, 30, 40];
    expect([
      cota("lower_bound", o, 20),
      cota("upper_bound", o, 20),
      cota("lower_bound", o, 30),
      cota("upper_bound", o, 30),
    ]).toEqual([1, 3, 3, 4]);
  });

  test("remove leaves what libc++ left", () => {
    const pasos = pasosQuitar();
    const k = pasos.findIndex((p) => p.foto.salida.length === 1);
    expect(pasos[k]!.foto.salida).toEqual(["6 3"]);
    expect(valores(pasos[k]!.foto)).toEqual([1, 3, 5, 2, 5, 2]);
    expect(valores(pasos.at(-1)!.foto)).toEqual([1, 3, 5]);
  });

  test("unique removes nothing until the row is sorted", () => {
    const pasos = pasosUnico();
    expect(pasos[0]!.predice!.respuesta).toBe("5");
    const cola = pasos.at(-2)!.foto;
    expect(valores(cola)).toEqual([1, 3, 4, 4, 4]);
    expect(cola.tiras[0]!.marcas[0]!.pos).toBe(3);
    expect(valores(pasos.at(-1)!.foto)).toEqual([1, 3, 4]);
  });

  test("accumulate adds in the type of its start", () => {
    expect(pasosAcumular().at(-1)!.foto.salida).toEqual(["0", "1.5"]);
  });

  test("back_inserter grows the vector", () => {
    expect(
      pasosDestino()
        .at(-1)!
        .foto.tiras[1]!.celdas.map((c) => c.valor),
    ).toEqual(["71", "91", "51"]);
  });

  test("the outputs of the three partial sorts hold their promise", () => {
    const orden: number[] = [...PUNTOS].sort((a, b) => b - a);
    expect([...TRAS.sort] as number[]).toEqual(orden);
    expect(TRAS.partial_sort.slice(0, 3) as number[]).toEqual(
      orden.slice(0, 3),
    );
    const n = TRAS.nth_element;
    expect(n[3]).toBe(70);
    expect(n.slice(0, 3).every((x) => x <= 70)).toBe(true);
    expect(n.slice(4).every((x) => x >= 70)).toBe(true);
    expect(
      pasosPagar()
        .at(-1)!
        .foto.barras.map((b) => b.valor),
    ).toEqual([
      COMPARACIONES.sort,
      COMPARACIONES.partial_sort,
      COMPARACIONES.nth_element,
    ]);
  });

  test("a comparison that accepts equals leaves the vector", () => {
    const f = pasosEstricto().at(-1)!.foto;
    expect(f.fallo?.id).toBe("comparador");
  });

  test("stable keeps arrival order and tie breaks the draws", () => {
    const pasos = pasosEstable();
    const t = pasos.find((p) => p.texto.startsWith("`std::sort`"));
    const k = pasos.indexOf(t!);
    expect(pasos[k - 1]!.foto.tiras[0]!.celdas.map((c) => c.valor)).toEqual([
      "ana2",
      "ana4",
      "luz1",
      "luz3",
    ]);
    const nombres = [...JUGADORES]
      .sort((a, b) => (antesJugador(a, b) ? -1 : 1))
      .map((j) => j.nombre);
    expect(nombres).toEqual(["luz", "ana", "eva"]);
  });
});

test("reading the end is caught", () => {
  expect(pasosRango().some((p) => p.foto.fallo?.id === "fin")).toBe(true);
});

describe("el banco", () => {
  test("each challenge comes from a real run", () => {
    expect(probar("find", "ordenado", 25).logros).toEqual(["no-esta"]);
    expect(probar("remove", "doses", 4).logros).toEqual(["no-quita"]);
    expect(probar("unique", "salteados", 0).logros).toEqual(["vecinos"]);
    expect(probar("lower_bound", "ordenado", 25).logros).toEqual(["ausente"]);
    expect(probar("lower_bound", "salteados", 3).logros).toEqual(["sin-orden"]);
    expect(probar("find", "ordenado", 20).logros).toEqual([]);
  });
});

test("every question has an answer the model computed", () => {
  const nombres = Object.keys(CAPITULOS) as CapituloGuiado[];
  const preguntas = nombres.flatMap((c) =>
    CAPITULOS[c]().flatMap((p) => p.predice ?? []),
  );
  expect(preguntas.length).toBeGreaterThanOrEqual(11);
  for (const p of preguntas)
    expect(
      p.opciones.map((o) => o.id),
      p.pregunta,
    ).toContain(p.respuesta);
  for (const c of nombres)
    expect(
      CAPITULOS[c]().some((p) => p.predice),
      c,
    ).toBe(true);
});

test("on a phone nothing leaves the stage and no two labels touch", () => {
  const nombres = Object.keys(CAPITULOS) as CapituloGuiado[];
  for (const c of nombres) {
    const fotos = CAPITULOS[c]().map((p) => p.foto);
    for (const angosto of [true, false]) {
      const niveles = nivelesDe(fotos, angosto);
      const alto = altoCeldas(fotos, angosto);
      for (const f of fotos) {
        const m = distribuirCeldas(f, angosto, niveles);
        expect(m.alto).toBeLessThanOrEqual(alto);
        for (const t of m.tiras) {
          const rects = [...t.celdas.values(), ...(t.fin ? [t.fin] : [])];
          for (const r of rects) {
            expect(r.x).toBeGreaterThanOrEqual(0);
            expect(r.x + r.w, c).toBeLessThanOrEqual(m.ancho);
          }
          t.marcas.forEach((a, i) => {
            expect(a.rect.x).toBeGreaterThanOrEqual(0);
            expect(a.rect.x + a.rect.w, c).toBeLessThanOrEqual(m.ancho);
            t.marcas.slice(i + 1).forEach((b) => {
              const separadas =
                a.rect.y !== b.rect.y ||
                a.rect.x + a.rect.w <= b.rect.x ||
                b.rect.x + b.rect.w <= a.rect.x;
              expect(separadas, `${c}: ${a.nombre} y ${b.nombre}`).toBe(true);
            });
          });
        }
      }
    }
  }
});

test("the writes of each way to erase are the counted ones", () => {
  const v = [1, 2, 3, 2, 5, 2];
  expect(escriturasUnoAUno(v, 2)).toBe(6);
  expect(escriturasCompactar(v, 2)).toBe(2);
  expect(
    CAPITULOS.borrar()
      .at(-1)!
      .foto.barras.map((b) => b.valor),
  ).toEqual([6, 2]);
});

test("end says the size, not found and empty", () => {
  const pasos = CAPITULOS.fronteras();
  expect(pasos.at(-1)!.foto.salida).toEqual(["en la posición 2"]);
  expect(pasos.find((p) => p.predice)!.predice!.respuesta).toBe("end");
});

test("an index stays valid and stops naming the element", () => {
  expect(CAPITULOS.indice().at(-1)!.foto.salida).toEqual(["30", "40"]);
});
