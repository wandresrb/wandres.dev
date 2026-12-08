import { expect, test } from "bun:test";
import {
  casiOrdenado,
  contar,
  contarInsercion,
  contarMezcla,
  distanciaMaxima,
  huecosDe,
  igualesCruzados,
  inversiones,
  medirCorte,
  medirCrecimiento,
  pasosCorte,
  pasosCrecimiento,
  trazarBorrado,
  trazarConteo,
  trazarCorrimiento,
  trazarDesplazar,
  trazarEntera,
  trazarEscalera,
  trazarEstable,
  trazarExtremos,
  trazarInsercion,
  trazarMano,
  trazarPrueba,
  trazarVuelta,
} from "./insercion";

const ordenar = (a: readonly number[]) => [...a].sort((x, y) => x - y);

test("the run sorts and leaves every value in place", () => {
  for (const a of [
    [5, 2, 4, 6, 1, 3],
    [2, 1],
    [3, 3, 1, 3],
    [-4, 9, -7, 0],
    [1, 2, 3],
  ]) {
    const fin = trazarInsercion(a).at(-1)!;
    expect(fin.fase).toBe("fin");
    expect(fin.celdas).toEqual(ordenar(a));
    expect(a.map((v, id) => fin.celdas[fin.posicion[id]!] === v)).not.toContain(
      false,
    );
  }
});

test("the lesson's lap comes out of the run", () => {
  const pasos = trazarVuelta([2, 4, 5, 6, 1, 3]);
  expect(pasos[0]!.vuelta).toBe(4);
  const filas = pasos
    .filter((p) => p.fase === "desplaza" || p.fase === "entra")
    .map((p) => [p.celdas.join(""), p.j]);
  expect(filas).toEqual([
    ["245663", 2],
    ["245563", 1],
    ["244563", 0],
    ["224563", -1],
    ["124563", -1],
  ]);
});

test("while it is shifting, the key is only in clave", () => {
  const paso = trazarVuelta([2, 4, 5, 6, 1, 3]).find(
    (p) => p.fase === "desplaza",
  )!;
  expect(paso.celdas).not.toContain(1);
  expect(paso.clave).toBe(1);
});

test("the lesson's table of laps comes out of the run", () => {
  const { filas } = trazarInsercion([5, 2, 4, 6, 1, 3]).at(-1)!;
  expect(filas.map((f) => [f.i, f.inserta, f.desplazamientos])).toEqual([
    [1, 2, 1],
    [2, 4, 1],
    [3, 6, 0],
    [4, 1, 4],
    [5, 3, 3],
  ]);
  expect(filas[3]!.celdas).toEqual([1, 2, 4, 5, 6, 3]);
});

test("every lap keeps the invariant and leaves the rest untouched", () => {
  for (const p of trazarInsercion([5, 2, 4, 6, 1, 3])) {
    if (p.fase === "vuelta" || p.fase === "entra" || p.fase === "fin")
      expect(p.prefijoBien).toBe(true);
    expect(p.restoIntacto).toBe(true);
  }
});

test("a question of the whole run is about a lap still to come", () => {
  const pasos = trazarEntera([5, 2, 4, 6, 1, 3]);
  const con = pasos.filter((p) => p.pregunta);
  expect(con.length).toBeGreaterThan(0);
  for (const p of con) {
    const fila = pasos.at(-1)!.filas.find((f) => f.i === p.vuelta)!;
    expect(p.fase).toBe("vuelta");
    expect(p.pregunta!.respuesta).toBe(String(fila.desplazamientos));
    expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
    expect(p.filas.some((f) => f.i === p.vuelta)).toBe(false);
  }
});

test("the proof stands on real moments of the run", () => {
  const [inicio, antes, despues, salida, fin] = trazarPrueba([
    5, 2, 4, 6, 1, 3,
  ]);
  expect(inicio!.i).toBe(1);
  expect(antes!.vuelta).toBe(4);
  expect(despues!.fase).toBe("entra");
  expect(despues!.celdas.slice(0, 5)).toEqual([1, 2, 4, 5, 6]);
  expect(salida!.i).toBe(6);
  expect(fin!.prefijoBien).toBe(true);
});

test("the hand asks for the gap the card really goes to", () => {
  const pasos = trazarMano([5, 9, 3, 7]);
  const sitios = pasos.filter((p) => p.pregunta);
  expect(sitios.map((p) => p.pregunta!.respuesta)).toEqual([
    "después del 5",
    "antes del 5",
    "entre 5 y 9",
  ]);
  expect(pasos.at(-1)!.mano).toEqual([3, 5, 7, 9]);
  expect(huecosDe([5, 9])).toEqual([
    "antes del 5",
    "entre 5 y 9",
    "después del 9",
  ]);
  for (const p of sitios) {
    expect(p.pregunta!.opciones).toEqual(huecosDe(p.mano));
    expect(p.mano).not.toContain(p.nueva);
  }
});

test("shifting costs 5 writes where swapping costs 8", () => {
  const fin = trazarDesplazar([2, 4, 5, 6, 1, 3]).at(-1)!;
  expect(fin.desplazar.escrituras).toBe(5);
  expect(fin.intercambiar.escrituras).toBe(8);
  expect(fin.desplazar.celdas).toEqual(fin.intercambiar.celdas);
  expect(fin.desplazar.celdas).toEqual([1, 2, 4, 5, 6, 3]);
});

test("the wrong direction loses what the right one keeps", () => {
  const a = [2, 4, 5, 6, 1, 3];
  const fin = (m: Parameters<typeof trazarCorrimiento>[1]) =>
    trazarCorrimiento(a, m).at(-1)!;
  expect(fin("bien").celdas).toEqual([1, 2, 4, 5, 6, 3]);
  expect(fin("bien").perdidos).toEqual([]);
  expect(fin("izquierda").celdas).toEqual([1, 2, 2, 2, 2, 3]);
  expect(fin("izquierda").perdidos).toEqual([4, 5, 6]);
  expect(fin("sin-clave").celdas).toEqual([6, 2, 4, 5, 6, 3]);
  expect(fin("sin-clave").perdidos).toEqual([1]);
  for (const p of trazarCorrimiento(a, "bien")) expect(p.perdidos).toEqual([]);
});

test("the left-to-right question matches what the run writes", () => {
  const pasos = trazarCorrimiento([2, 4, 5, 6, 1, 3], "izquierda");
  const k = pasos.findIndex((p) => p.pregunta);
  const p = pasos[k]!;
  expect(p.celdas[p.hacia!]).toBe(Number(p.pregunta!.respuesta));
});

test("strict > keeps equal values in order and ≥ crosses them", () => {
  const notas = [7, 5, 7, 3, 5];
  const bien = trazarEstable(notas, ">");
  const mal = trazarEstable(notas, "≥");
  expect(bien.at(-1)!.celdas).toEqual(ordenar(notas));
  expect(mal.at(-1)!.celdas).toEqual(ordenar(notas));
  expect(igualesCruzados(bien.at(-1)!)).toBe(0);
  expect(igualesCruzados(mal.at(-1)!)).toBe(2);
  expect(bien.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("Se detiene");
  expect(mal.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("Sigue");
});

test("the lesson's counts come out of the run", () => {
  expect(contar([1, 2, 3, 4, 5, 6])).toMatchObject({
    comparaciones: 5,
    desplazamientos: 0,
  });
  expect(contar([6, 5, 4, 3, 2, 1])).toMatchObject({
    comparaciones: 15,
    desplazamientos: 15,
  });
  expect(contar([5, 2, 4, 6, 1, 3])).toMatchObject({
    inversiones: 9,
    comparaciones: 12,
    desplazamientos: 9,
    escrituras: 13,
    llegaronACero: 2,
  });
  expect(contar([1, 2, 4, 3, 5, 7, 6, 8])).toMatchObject({
    inversiones: 2,
    comparaciones: 9,
    desplazamientos: 2,
    escrituras: 4,
    llegaronACero: 0,
  });
});

test("the pairs of the lesson are the inversions", () => {
  const a = [5, 2, 4, 6, 1, 3];
  expect(inversiones(a).map(([x, y]) => [a[x], a[y]])).toEqual([
    [5, 2],
    [5, 4],
    [5, 1],
    [5, 3],
    [2, 1],
    [4, 1],
    [4, 3],
    [6, 1],
    [6, 3],
  ]);
});

test("the formulas hold for 300 random arrays", () => {
  let s = 12345;
  const azar = (m: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s % m;
  };
  for (let k = 0; k < 300; k++) {
    const a = Array.from({ length: 2 + azar(11) }, () => azar(9));
    const c = contar(a);
    expect(c.desplazamientos).toBe(c.inversiones);
    expect(c.comparaciones).toBe(
      c.inversiones + (a.length - 1) - c.llegaronACero,
    );
    const pasos = trazarInsercion(a);
    expect(pasos.at(-1)!.cuentas).toEqual({
      comparaciones: c.comparaciones,
      desplazamientos: c.desplazamientos,
      escrituras: c.escrituras,
    });
    expect(c.inversiones).toBeLessThanOrEqual(a.length * distanciaMaxima(a));
    const borrado = trazarBorrado(a);
    for (const p of borrado)
      expect(p.vivos.length + p.hechos).toBe(c.inversiones);
    expect(borrado.at(-1)!.vivos).toEqual([]);
  }
});

test("each shift erases exactly the pair of the key and the value it passes", () => {
  const pasos = trazarBorrado([5, 2, 4, 6, 1, 3]);
  pasos.forEach((p, k) => {
    if (p.fase !== "desplaza") return;
    const foco = pasos[k - 1]!.foco!;
    expect(pasos[k - 1]!.vivos).toContain(foco);
    expect(p.vivos).not.toContain(foco);
    expect(p.vivos.length).toBe(pasos[k - 1]!.vivos.length - 1);
  });
});

test("counting finds every pair, one left value at a time", () => {
  const pasos = trazarConteo([5, 2, 4, 6, 1, 3]);
  expect(pasos.at(-1)!.vivos.length).toBe(9);
  const q = pasos.find((p) => p.pregunta)!;
  const antes = pasos[pasos.indexOf(q) - 1]!;
  expect(String(q.vivos.length - antes.vivos.length)).toBe(
    q.pregunta!.respuesta,
  );
});

test("the two ends draw a flat line and a staircase", () => {
  const pasos = trazarExtremos(6);
  const [orden, reves] = pasos.at(-1)!.carriles;
  expect(orden!.conteo.vueltas.map((v) => v.comparaciones)).toEqual([
    1, 1, 1, 1, 1,
  ]);
  expect(reves!.conteo.vueltas.map((v) => v.desplazamientos)).toEqual([
    1, 2, 3, 4, 5,
  ]);
  expect(pasos.at(-1)!.hasta).toBe(5);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe(
    String(reves!.conteo.vueltas[q.hasta - 1]!.desplazamientos),
  );
});

test("a run on one input walks lap by lap", () => {
  const pasos = trazarEscalera([5, 2, 4, 6, 1, 3]);
  expect(pasos.at(-1)!.hasta).toBe(5);
  expect(pasos.map((p) => p.hasta)).toEqual([0, 1, 2, 3, 4, 5, 5]);
  const v = pasos.at(-1)!.carriles[0]!.conteo.vueltas;
  expect(v.map((x) => x.llegoACero)).toEqual([true, false, false, true, false]);
});

test("merge sort makes 12 to 17 comparisons on 8 values", () => {
  const permutar = (r: number[]): number[][] =>
    r.length < 2
      ? [r]
      : r.flatMap((v, k) =>
          permutar([...r.slice(0, k), ...r.slice(k + 1)]).map((p) => [v, ...p]),
        );
  const cuentas = permutar([1, 2, 3, 4, 5, 6, 7, 8]).map(
    (p) => contarMezcla(p).comparaciones,
  );
  expect(Math.min(...cuentas)).toBe(12);
  expect(Math.max(...cuentas)).toBe(17);
});

test("each value of a nearly sorted input stays within d of its place", () => {
  for (const d of [1, 4, 16]) {
    const a = [...casiOrdenado(2000, d, 7)];
    expect(distanciaMaxima(a)).toBeLessThanOrEqual(d);
  }
  expect(
    contarInsercion(casiOrdenado(1000, 1, 7)).desplazamientos,
  ).toBeLessThan(1000);
});

test("the same input gives the same measure", () => {
  expect(medirCrecimiento("pocos")).toEqual(medirCrecimiento("pocos"));
});

test("with a million nearly sorted values merge sort does about ten times more", () => {
  const fila = medirCrecimiento("pocos").at(-1)!;
  expect(fila.n).toBe(1_000_000);
  const veces = fila.mezcla / fila.insercion!;
  expect(veces).toBeGreaterThan(9);
  expect(veces).toBeLessThan(11);
});

test("on random data the growth is not measured where it would take minutes", () => {
  const filas = medirCrecimiento("azar");
  expect(filas.at(-1)!.insercion).toBeNull();
  const con = filas.filter((f) => f.insercion !== null);
  const ultima = con.at(-1)!;
  expect(ultima.insercion!).toBeGreaterThan(ultima.mezcla);
});

test("the steps of the growth never show the mark they ask about", () => {
  const filas = medirCrecimiento("pocos");
  const pasos = pasosCrecimiento(filas, "pocos");
  const q = pasos.find((p) => p.pregunta)!;
  expect(pasos.at(-1)!.hasta).toBe(filas.length);
  expect(q.hasta).toBe(filas.length);
  expect(q.pregunta!.respuesta).toBe("Inserción");
});

test("cutting over to insertion beats pure merge sort on short pieces", () => {
  const filas = medirCorte("azar");
  const pura = filas[0]!;
  const mejor = filas.reduce((x, y) => (y.operaciones < x.operaciones ? y : x));
  expect(pura.corte).toBe(1);
  expect(mejor.corte).toBeGreaterThan(1);
  expect(mejor.corte).toBeLessThan(128);
  expect(mejor.operaciones).toBeLessThan(pura.operaciones);
  expect(filas.at(-1)!.operaciones).toBeGreaterThan(mejor.operaciones);
  const q = pasosCorte(filas).find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("Sube");
});
