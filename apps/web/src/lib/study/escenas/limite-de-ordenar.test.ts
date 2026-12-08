import { expect, test } from "bun:test";
import {
  ascendente,
  comparacionesInsercion,
  comparacionesMezcla,
  construirArbol,
  digitoDe,
  factorial,
  filaPiso,
  leerDistintos,
  maximoMezcla,
  medirPrecio,
  medirRadix,
  minimoComparaciones,
  nombreOrden,
  ordenarConteo,
  peorEntradaMezcla,
  permutaciones,
  radix256,
  trazarConteo,
  trazarDigitos,
  trazarDoblar,
  trazarFactores,
  trazarHechos,
  trazarOrdenes,
  trazarPrecio,
  trazarPresupuesto,
  trazarPromesas,
  trazarRadix,
  trazarRecorrido,
  trazarTabla,
} from "./limite-de-ordenar";

const hojas = (n: number, metodo: "insercion" | "mezcla") =>
  construirArbol(n, metodo).nodos.filter((x) => x.orden);

test("three values have the six orders of the lesson", () => {
  expect(permutaciones(3).map(nombreOrden)).toEqual([
    "a b c",
    "a c b",
    "b a c",
    "b c a",
    "c a b",
    "c b a",
  ]);
  expect(permutaciones(4).length).toBe(24);
});

test("the insertion tree for three values is the tree of the lesson", () => {
  const { nodos } = construirArbol(3, "insercion");
  const pregunta = (id: number): string => {
    const x = nodos[id]!;
    return x.orden
      ? nombreOrden(x.orden)
      : `${"abc"[x.x!]}≤${"abc"[x.y!]}? (${pregunta(x.si!)}) (${pregunta(x.no!)})`;
  };
  expect(pregunta(0)).toBe(
    "a≤b? (b≤c? (a b c) (a≤c? (a c b) (c a b))) (a≤c? (b a c) (b≤c? (b c a) (c b a)))",
  );
});

test("any tree has one leaf per order and every question has two answers", () => {
  for (const metodo of ["insercion", "mezcla"] as const)
    for (const n of [2, 3, 4]) {
      const arbol = construirArbol(n, metodo);
      expect(hojas(n, metodo).length).toBe(Number(factorial(n)));
      expect(arbol.altura).toBeGreaterThanOrEqual(minimoComparaciones(n));
      for (const x of arbol.nodos)
        if (!x.orden) {
          expect(x.si).toBeDefined();
          expect(x.no).toBeDefined();
        }
    }
});

test("the height of each tree is the worst run of its algorithm", () => {
  expect(construirArbol(3, "insercion").altura).toBe(3);
  expect(construirArbol(4, "insercion").altura).toBe(6);
  expect(construirArbol(4, "mezcla").altura).toBe(5);
  expect(construirArbol(4, "insercion").corto).toBe(3);
});

test("the walk of the lesson: 7, 2, 5 ends on b c a after 3 comparisons", () => {
  const pasos = trazarRecorrido([7, 2, 5], "insercion");
  const fin = pasos.at(-1)!;
  expect(fin.comparaciones).toBe(3);
  expect(fin.texto).toContain("b c a");
  expect(fin.texto).toContain("2, 5, 7");
  const conPregunta = pasos.find((p) => p.pregunta)!;
  expect(conPregunta.pregunta!.respuesta).toBe("no");
});

test("each answer leaves only the orders that fit it", () => {
  const pasos = trazarOrdenes([7, 2, 5]);
  const quedan = pasos.map((p) => p.quedan);
  expect(quedan[0]).toBe(6);
  expect(quedan.at(-1)).toBe(1);
  for (let k = 1; k < quedan.length; k += 1)
    expect(quedan[k]!).toBeLessThanOrEqual(quedan[k - 1]!);
  const fin = pasos.at(-1)!;
  expect(nombreOrden(permutaciones(3)[fin.montones[0]!.ordenes[0]!]!)).toBe(
    "b c a",
  );
  const pregunta = pasos.find((p) => p.pregunta)!;
  expect(pregunta.quedan).toBe(6);
  expect(pregunta.pregunta!.respuesta).toBe("3");
});

test("two comparisons leave orders sharing a pile; three do not", () => {
  const dos = trazarPresupuesto(3, 2).at(-1)!;
  expect(dos.montones.length).toBe(4);
  expect(dos.montones.map((m) => m.ordenes.length).sort()).toEqual([
    1, 1, 2, 2,
  ]);
  expect(dos.montones.filter((m) => m.dudoso).length).toBe(2);
  const tres = trazarPresupuesto(3, 3).at(-1)!;
  expect(tres.montones.every((m) => m.ordenes.length === 1)).toBe(true);
  for (const h of [1, 2, 3, 4, 5]) {
    const fin = trazarPresupuesto(4, h).at(-1)!;
    expect(fin.montones.length).toBeLessThanOrEqual(2 ** h);
  }
  const pasos = trazarPresupuesto(3, 2);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("No");
  expect(pasos.findIndex((p) => p.pregunta)).toBe(pasos.length - 2);
});

test("the facts of the tree stand on real runs", () => {
  const pasos = trazarHechos([3, 1, 4, 2], "mezcla", true);
  const altura = pasos.find((p) => p.fase === "altura")!;
  expect(altura.camino.length - 1).toBe(5);
  expect(pasos.find((p) => p.fase === "corto")!.camino.length - 1).toBe(
    construirArbol(4, "mezcla").corto,
  );
  expect(pasos.at(-1)!.texto).toContain("5");
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("5");
});

test("the floor is the lesson's table", () => {
  const filas = [3, 4, 5, 8, 10, 1000].map(filaPiso);
  expect(filas.map((f) => f.minimo)).toEqual([3, 5, 7, 16, 22, 8530]);
  expect(filas.map((f) => f.mezcla)).toEqual([3, 5, 8, 17, 25, 8977]);
  expect(filas[0]!.ordenes).toBe("6");
  expect(filas[3]!.ordenes).toBe("40\u00a0320");
  expect(filas[4]!.ordenes).toBe("3\u00a0628\u00a0800");
  expect(filas[5]!.ordenes).toBe("2568 cifras");
});

test("the worst input is really the worst of merge sort", () => {
  for (const n of [2, 3, 4, 5, 6, 7]) {
    let peor = 0;
    for (const o of permutaciones(n))
      peor = Math.max(peor, comparacionesMezcla(o));
    expect(comparacionesMezcla(peorEntradaMezcla(n))).toBe(peor);
    expect(maximoMezcla(n)).toBe(peor);
  }
  const m = 1000;
  expect(comparacionesMezcla(peorEntradaMezcla(m))).toBe(8977);
  expect([...peorEntradaMezcla(9)].sort((x, y) => x - y)).toEqual(
    ascendente(9),
  );
});

test("insertion needs n − 1 on sorted input and everything on reversed", () => {
  expect(comparacionesInsercion(ascendente(1000))).toBe(999);
  expect(comparacionesInsercion(ascendente(10).reverse())).toBe(45);
});

test("capacity doubles until it holds every order", () => {
  const pasos = trazarDoblar(3);
  expect(pasos.map((p) => p.h)).toEqual([0, 1, 2, 3]);
  expect(pasos.at(-1)!.capacidad).toBe("8");
  expect(pasos.find((p) => p.pregunta)!.h).toBe(2);
  expect(trazarDoblar(8).at(-1)!.h).toBe(16);
});

test("half the factors of n! are at least n/2", () => {
  for (const n of [4, 7, 8, 21]) {
    const pasos = trazarFactores(n);
    const p = pasos[0]!;
    expect(p.factores.length).toBe(n);
    expect(p.grandes).toBeGreaterThanOrEqual(n / 2);
    expect(p.grandes).toBe(p.factores.filter((f) => f >= n / 2).length);
    expect(p.real).toBeGreaterThanOrEqual(p.cota);
  }
  expect(trazarFactores(8)[0]!.cota).toBe(8);
  expect(trazarFactores(8).find((p) => p.pregunta)!.pregunta!.respuesta).toBe(
    "5",
  );
});

test("the table walks a row at a time and asks before showing it", () => {
  const pasos = trazarTabla();
  expect(pasos.map((p) => p.hasta)).toEqual(pasos.map((_, k) => k + 1));
  const conPregunta = pasos.find((p) => p.pregunta)!;
  expect(conPregunta.filas[conPregunta.hasta - 1]!.n).toBe(5);
  expect(conPregunta.pregunta!.respuesta).toBe("7");
  expect(trazarTabla([77]).some((p) => p.filas.some((f) => f.n === 77))).toBe(
    true,
  );
});

test("each claim is judged by the three questions, on measured numbers", () => {
  const pasos = trazarPromesas();
  const veredictos = pasos.filter((p) => p.fase === "veredicto");
  const imposible = veredictos[0]!;
  expect(imposible.marca).toBe(5000);
  expect(imposible.piso).toBe(8530);
  expect(imposible.puede).toBe(false);
  expect(veredictos[1]!.marca).toBe(8977);
  expect(veredictos[1]!.puede).toBe(true);
  expect(veredictos[2]!.marca).toBe(999);
  expect(veredictos[2]!.peor).toBe(false);
  expect(veredictos[2]!.puede).toBe(true);
  const sinComparar = veredictos.find((p) => !p.compara)!;
  expect(sinComparar.marca).toBe(0);
  expect(sinComparar.puede).toBe(true);
  const azar = pasos.at(-1)!;
  expect(azar.marca!).toBeGreaterThan(200_000);
  for (const p of pasos.filter((x) => x.pregunta))
    expect(p.fase).toBe("afirma");
});

test("the student's own promise is judged against the floor", () => {
  const juzga = (n: number, c: number) =>
    trazarPromesas({ n, comparaciones: c }).at(-1)!;
  expect(juzga(1000, 8000).puede).toBe(false);
  expect(juzga(1000, 8530).puede).toBe(true);
  expect(juzga(5, 7).texto).toContain("merge sort");
  expect(juzga(5, 8).puede).toBe(true);
});

test("counting: the lesson's run, pass by pass", () => {
  const a = [3, 1, 2, 1, 0, 3, 1];
  const pasos = trazarConteo(a, "izquierda", true);
  const contados = pasos.filter((p) => p.fase === "cuenta").at(-1)!;
  expect(contados.c).toEqual([1, 3, 1, 2]);
  const acumulados = pasos.filter((p) => p.fase === "acumula").at(-1)!;
  expect(acumulados.inicio).toEqual([0, 1, 4, 5]);
  const destinos = pasos
    .filter((p) => p.fase === "coloca" && !p.pregunta)
    .map((p) => p.destino);
  expect(destinos).toEqual([5, 1, 4, 2, 0, 6, 3]);
  const fin = pasos.at(-1)!;
  expect(fin.r.map((f) => f!.clave)).toEqual([0, 1, 1, 1, 2, 3, 3]);
  expect(fin.pasos).toBe(7 + 4 + 7);
  const preguntas = pasos.filter((p) => p.pregunta);
  expect(preguntas[0]!.pregunta!.respuesta).toBe("4");
  expect(preguntas[1]!.oculta).toBe(1);
  expect(preguntas[1]!.pregunta!.respuesta).toBe("2");
  expect(preguntas[1]!.r.filter(Boolean).length).toBe(3);
});

test("left to right is stable; right to left reverses the equals", () => {
  const a = [3, 1, 2, 1, 0, 3, 1];
  const notas = (colocacion: "izquierda" | "derecha") =>
    trazarConteo(a, colocacion)
      .at(-1)!
      .r.filter((f) => f!.clave === 1)
      .map((f) => f!.nota);
  expect(notas("izquierda")).toEqual(["a", "b", "c"]);
  expect(notas("derecha")).toEqual(["c", "b", "a"]);
});

test("rewriting from the counts sorts the keys and loses the rest", () => {
  const fin = trazarConteo([2, 1, 2], "desde-conteos").at(-1)!;
  expect(fin.r.map((f) => f!.clave)).toEqual([1, 2, 2]);
  expect(fin.r.every((f) => f!.nota === "")).toBe(true);
});

test("counting sorts and its steps are 2n + k + 1", () => {
  const { r, pasos } = ordenarConteo([5, 0, 5, 2], 5);
  expect([...r]).toEqual([0, 2, 5, 5]);
  expect(pasos).toBe(2 * 4 + 6);
});

test("the radix run of the lesson, pass by pass", () => {
  const a = [329, 457, 657, 839, 436, 720, 355];
  const pasos = trazarDigitos(a, "menos");
  const filas = pasos
    .filter((p) => p.fase === "recoge")
    .map((p) => p.fila.map((id) => a[id]));
  expect(filas).toEqual([
    [720, 355, 436, 457, 657, 329, 839],
    [720, 329, 436, 839, 355, 457, 657],
    [329, 355, 436, 457, 657, 720, 839],
  ]);
  expect(
    pasos.filter((p) => p.fase === "recoge").every((p) => p.invariante),
  ).toBe(true);
  expect(pasos.at(-1)!.pasos).toBe(3 * (2 * 7 + 10));
  const pregunta = pasos.find((p) => p.pregunta)!.pregunta!;
  expect(pregunta.opciones).toContain(pregunta.respuesta);
  expect(pasos.find((p) => p.pregunta)!.fase).toBe("recoge");
});

test("the two broken variants do not sort the lesson's array", () => {
  const a = [329, 457, 657, 839, 436, 720, 355];
  const ordenado = [...a].sort((x, y) => x - y);
  const final = (v: "mas" | "inestable") =>
    trazarDigitos(a, v)
      .at(-1)!
      .fila.map((id) => a[id]);
  expect(final("mas")).not.toEqual(ordenado);
  expect(final("inestable")).not.toEqual(ordenado);
  expect(trazarDigitos(a, "mas").at(-1)!.ordenado).toBe(false);
  expect(digitoDe(457, 1)).toBe(5);
});

test("repeated values and one digit are fine", () => {
  const fin = trazarDigitos([5, 3, 5], "menos").at(-1)!;
  expect(fin.ordenado).toBe(true);
  expect(fin.fila.length).toBe(3);
});

test("base 256 sorts 32-bit keys in 4 passes of 2n + 256 steps", () => {
  const a = Uint32Array.from([4_000_000_000, 7, 65536, 256, 1, 16777216]);
  const { r, pasos } = radix256(a);
  expect([...r]).toEqual([1, 7, 256, 65536, 16777216, 4_000_000_000]);
  expect(pasos).toBe(4 * (2 * 6 + 256));
});

test("counting wins while k is small and loses when k dominates", () => {
  const filas = medirPrecio(1000);
  expect(filas[0]!.marca).toBe(10);
  expect(filas[0]!.lineal).toBeLessThan(filas[0]!.mezcla);
  expect(filas.at(-1)!.lineal).toBeGreaterThan(filas.at(-1)!.mezcla);
  const pasos = trazarPrecio(1000);
  const p = pasos.find((x) => x.pregunta)!;
  const fila = p.filas[p.hasta - 1]!;
  expect(p.pregunta!.respuesta).toBe(
    fila.lineal < fila.mezcla ? "Conteo" : "Merge sort",
  );
});

test("a million 32-bit keys: about 8 million steps against 19 million", () => {
  const filas = medirRadix();
  const millon = filas.at(-1)!;
  expect(millon.marca).toBe(1_000_000);
  expect(millon.lineal).toBe(4 * (2 * 1_000_000 + 256));
  expect(millon.mezcla).toBeGreaterThan(18_000_000);
  expect(millon.mezcla).toBeLessThan(20_000_000);
  expect(trazarRadix(filas).length).toBe(filas.length);
});

test("distinct values are required to speak of one order", () => {
  expect(leerDistintos("7, 2, 5").ok).toBe(true);
  expect(leerDistintos("7, 2, 7").ok).toBe(false);
  expect(leerDistintos("7").ok).toBe(false);
  expect(leerDistintos("1, 2, 3, 4, 5").ok).toBe(false);
});
