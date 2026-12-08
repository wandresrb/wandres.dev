import { describe, expect, test } from "bun:test";
import {
  guionCostoDeque,
  maximoVentana,
  medirAlFinal,
  medirAlInicio,
  medirContiguo,
  medirPeorOperacion,
  medirVaciar,
  medirVentana,
} from "./buffer-y-deque-usos";

const fuerzaBruta = (v: readonly number[], k: number) =>
  Array.from({ length: Math.max(0, v.length - k + 1) }, (_, i) =>
    Math.max(...v.slice(i, i + k)),
  );

describe("máximo de una ventana", () => {
  test("da los máximos de la clase", () => {
    expect(maximoVentana([4, 2, 12, 3, 5, 1], 3).maximos).toEqual([
      12, 12, 12, 5,
    ]);
  });

  test("coincide con mirar cada ventana entera", () => {
    let s = 3;
    const v = Array.from({ length: 200 }, () => {
      s = (s * 1103515245 + 12345) % 2147483648;
      return s % 50;
    });
    for (const k of [1, 2, 3, 7, 200])
      expect(maximoVentana(v, k).maximos).toEqual(fuerzaBruta(v, k));
  });

  test("la deque es decreciente en cada paso y su frente está en la ventana", () => {
    const v = [4, 2, 12, 3, 5, 1];
    for (const p of maximoVentana(v, 3).pasos) {
      const valores = p.deque.map((q) => v[q]!);
      expect(valores).toEqual([...valores].sort((a, b) => b - a));
      if (p.fase === "maximo")
        expect(p.deque[0]).toBeGreaterThanOrEqual(p.desde);
    }
  });

  test("la tira de la clase pasa por sus estados", () => {
    const v = [4, 2, 12, 3, 5, 1];
    const pasos = maximoVentana(v, 3).pasos;
    const alEntrar = pasos
      .filter((p) => p.fase === "maximo")
      .map((p) => p.deque.map((q) => v[q]));
    expect(alEntrar).toEqual([[12], [12, 3], [12, 5], [5, 1]]);
  });

  test("cada valor entra una vez y sale a lo sumo una", () => {
    const { operaciones } = maximoVentana([9, 8, 7, 6, 5, 4, 3, 2, 1], 3);
    expect(operaciones).toBeLessThanOrEqual(18);
    const larga = medirVentana(10_000, 100);
    expect(larga.operaciones).toBeLessThanOrEqual(20_000);
    expect(larga.bruta).toBe((10_000 - 100 + 1) * 100);
  });

  test("predice y sus respuestas existen", () => {
    const pasos = maximoVentana([4, 2, 12, 3, 5, 1], 3).pasos;
    const preguntas = pasos.filter((p) => p.predice);
    expect(preguntas).toHaveLength(2);
    expect(preguntas[0]!.predice!.respuesta).toBe(2);
    expect(preguntas[1]!.predice!.respuesta).toBe(2);
    expect(preguntas[1]!.deque).not.toContain(2);
  });
});

describe("comparada con el array", () => {
  test("por detrás cuestan lo mismo", () => {
    const m = medirAlFinal(1000);
    expect(m.deque).toBeLessThan(m.vector * 1.2);
    expect(m.vector).toBeLessThan(m.deque * 1.2);
  });

  test("por delante el array es cuadrático y la deque lineal", () => {
    const a = medirAlInicio(1000);
    const b = medirAlInicio(2000);
    expect(b.vector / a.vector).toBeGreaterThan(3.5);
    expect(b.deque / a.deque).toBeLessThan(2.5);
    expect(a.deque).toBeLessThan(3 * 1000 + 1);
  });

  test("vaciar cuesta n(n − 1)/2 en el array y n en el anillo", () => {
    const m = medirVaciar(1000);
    expect(m.vector).toBe((1000 * 999) / 2);
    expect(m.deque).toBe(1000);
  });

  test("la peor inserción del vector copia, la del anillo fijo no", () => {
    const m = medirPeorOperacion(1024);
    expect(m.vector).toBeGreaterThan(500);
    expect(m.deque).toBe(1);
  });

  test("una deque operada por los dos extremos queda partida", () => {
    expect(medirContiguo(1000).deque).toBe(1000);
    expect(medirContiguo(1000).vector).toBe(0);
  });

  test("cada paso llena una fila más y la pregunta sale de la medida", () => {
    const { pasos, tabla } = guionCostoDeque();
    expect(pasos.map((p) => p.filas)).toEqual(tabla.filas.map((_, i) => i + 1));
    const p = pasos.find((x) => x.predice)!;
    expect(p.medida.series[0]!.valores).toContain(
      p.predice!.respuesta as number,
    );
  });
});
