import { expect, test } from "bun:test";
import {
  LECCION,
  POR_KILO,
  crearEntrada,
  duracion,
  fuerzaBruta,
  leerMochila,
  mascaraDe,
  medirCeldas,
  miles,
  nombreSeleccion,
  ordenPor,
  reconstruir,
  resolver,
  resolverFila,
  trazarCifras,
  trazarCorto,
  trazarFila,
  trazarLlenar,
  trazarPrueba,
  trazarRamas,
  trazarRegla,
  trazarSombra,
  trazarTodas,
  trazarVoraz,
  trazarVuelta,
  valorDe,
  pesoDe,
  voraz,
  type Entrada,
} from "./mochila";

function azarosa(semilla: number): Entrada {
  let x = semilla;
  const r = (n: number) => {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    return (x >> 8) % n;
  };
  const pares: [number, number][] = Array.from({ length: 2 + r(4) }, () => [
    1 + r(8),
    1 + r(15),
  ]);
  return crearEntrada(3 + r(10), pares);
}

const AZAR = Array.from({ length: 40 }, (_, k) => azarosa(k + 7));

test("the lesson's table comes out of the run", () => {
  expect(resolver(LECCION)).toEqual([
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 10, 10, 10],
    [0, 0, 0, 0, 7, 10, 10, 10],
    [0, 0, 0, 6, 7, 10, 10, 13],
  ]);
});

test("every cell of the table is what trying every selection gives", () => {
  for (const e of AZAR) {
    const t = resolver(e);
    for (let i = 0; i <= e.objetos.length; i += 1)
      for (let c = 0; c <= e.W; c += 1)
        expect(t[i]![c]).toBe(fuerzaBruta(e.objetos.slice(0, i), c));
  }
});

test("the walk up finds objects that fit and add up to the answer", () => {
  expect(reconstruir(LECCION)).toEqual([1, 2]);
  for (const e of AZAR) {
    const d = reconstruir(e);
    expect(pesoDe(e, d)).toBeLessThanOrEqual(e.W);
    expect(valorDe(e, d)).toBe(resolver(e).at(-1)!.at(-1)!);
  }
});

test("the walk up runs the three rows of the lesson", () => {
  const pasos = trazarVuelta(LECCION).filter((p) => p.linea === "compara");
  expect(pasos.map((p) => [p.i, p.c])).toEqual([
    [3, 7],
    [2, 4],
    [1, 0],
  ]);
  expect(trazarVuelta(LECCION).at(-1)!.dentro).toEqual([2, 1]);
});

test("both greedy rules of the lesson lose, and the numbers match", () => {
  expect(valorDe(LECCION, voraz(LECCION, "valor"))).toBe(10);
  expect(valorDe(POR_KILO, voraz(POR_KILO, "densidad"))).toBe(7);
  expect(valorDe(POR_KILO, reconstruir(POR_KILO))).toBe(10);
});

test("the greedy run puts in only what fits, in the order of its rule", () => {
  expect(ordenPor(LECCION, "ligero")).toEqual([2, 1, 0]);
  expect(ordenPor(POR_KILO, "densidad")).toEqual([0, 1, 2]);
  for (const e of AZAR)
    for (const regla of ["valor", "densidad", "ligero"] as const) {
      const pasos = trazarVoraz(e, regla);
      for (const p of pasos)
        expect(pesoDe(e, p.dentro)).toBeLessThanOrEqual(e.W);
      expect(new Set(pasos.at(-1)!.dentro)).toEqual(new Set(voraz(e, regla)));
    }
});

test("a greedy question hides the selection it asks about", () => {
  const pasos = trazarVoraz(LECCION, "valor");
  const reto = pasos.find((p) => p.linea === "reto")!;
  expect(reto.referencia).toBeUndefined();
  expect(reto.pregunta!.respuesta).toBe("Los objetos 2 y 3");
  expect(reto.pregunta!.opciones).toContain("Los objetos 2 y 3");
  expect(new Set(reto.pregunta!.opciones).size).toBe(
    reto.pregunta!.opciones.length,
  );
  expect(pasos.at(-1)!.referencia).toEqual([1, 2]);
});

test("the greedy run says when the rule happens to win", () => {
  const e = crearEntrada(5, [
    [2, 9],
    [3, 4],
  ]);
  const pasos = trazarVoraz(e, "valor");
  expect(pasos.some((p) => p.linea === "reto")).toBe(false);
  expect(valorDe(e, pasos.at(-1)!.dentro)).toBe(13);
});

test("trying everything meets the 8 selections of the lesson", () => {
  const pasos = trazarTodas(LECCION);
  const ultima = pasos.filter((p) => p.linea === "prueba").at(-1)!;
  const marcas = ultima.probadas!;
  expect(marcas.length).toBe(8);
  expect(marcas.filter((m) => m === "no-cabe").length).toBe(3);
  expect(marcas.filter((m) => m === "mejor").length).toBe(1);
  expect(marcas.filter((m) => m === "cabe").length).toBe(4);
  expect(pasos.at(-1)!.referencia).toEqual([1, 2]);
  const pregunta = pasos.find((p) => p.pregunta)!.pregunta!;
  expect(pregunta.respuesta).toBe("16");
  expect(pasos.at(-1)!.texto).toContain("1 152 921 504 606 846 976");
});

test("each selection is tried once", () => {
  const pasos = trazarTodas(LECCION).filter((p) => p.linea === "prueba");
  expect(new Set(pasos.map((p) => mascaraDe(p.dentro))).size).toBe(8);
});

test("the short state never combines two objects", () => {
  const pasos = trazarCorto(LECCION);
  for (const p of pasos) expect(p.dentro.length).toBeLessThanOrEqual(1);
  expect(valorDe(LECCION, pasos.at(-1)!.dentro)).toBe(10);
  expect(pasos.at(-1)!.referencia).toEqual([1, 2]);
  const p = pasos.find((x) => x.pregunta)!;
  expect(p.pregunta!.respuesta).toBe("10");
  expect(p.pregunta!.opciones).toContain("17");
});

test("two selections meet in the lesson's tree", () => {
  const e = crearEntrada(6, [
    [2, 3],
    [2, 4],
  ]);
  const fin = trazarRamas(e).at(-1)!;
  expect(fin.enArbol).toBe(7);
  expect(fin.distintas).toBe(6);
  const cuatro = fin.nodos.find((n) => n.capa === 2 && n.libres === 4)!;
  expect(cuatro.veces).toBe(2);
  expect(cuatro.selecciones).toEqual([[0], [1]]);
});

test("the question of the tree comes before the node it asks about", () => {
  const e = crearEntrada(6, [
    [2, 3],
    [2, 4],
  ]);
  const pasos = trazarRamas(e);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.pregunta!.respuesta).toBe("2");
  expect(pasos[k]!.nodos.some((n) => n.capa === 2)).toBe(false);
  expect(pasos.slice(k).some((p) => p.oro)).toBe(true);
});

test("states stay under the bound, and only meet when weights add up alike", () => {
  const potencias = crearEntrada(12, [
    [1, 1],
    [2, 1],
    [4, 1],
  ]);
  const fin = trazarRamas(potencias).at(-1)!;
  expect(fin.enArbol).toBe(fin.distintas);
  expect(trazarRamas(potencias).some((p) => p.pregunta)).toBe(false);
  for (const e of AZAR) {
    const f = trazarRamas(e).at(-1)!;
    expect(f.distintas).toBeLessThanOrEqual((e.objetos.length + 1) * (e.W + 1));
    expect(f.distintas).toBeLessThanOrEqual(f.enArbol);
  }
});

test("a filled table ends where the solver ends, cell by cell", () => {
  for (const e of AZAR) {
    const pasos = trazarLlenar(e);
    expect(pasos.at(-1)!.tabla).toEqual(resolver(e));
  }
});

test("the filling stops at the two cells the lesson works out", () => {
  const preguntas = trazarLlenar(LECCION).filter((p) => p.pregunta);
  expect(preguntas.map((p) => [p.i, p.c])).toEqual([
    [2, 5],
    [3, 7],
  ]);
  expect(preguntas[0]!.pregunta!.respuesta).toBe("10");
  expect(preguntas[1]!.pregunta!.respuesta).toBe("13");
  for (const p of preguntas) {
    expect(p.tabla[p.i]![p.c!]).toBeUndefined();
    expect(p.comparar!.gana).toBeUndefined();
  }
});

test("a comparison reads the row above, and the larger side wins", () => {
  const p = trazarLlenar(LECCION).find(
    (x) => x.i === 3 && x.c === 7 && x.comparar?.gana,
  )!;
  expect(p.comparar).toMatchObject({ sin: 10, base: 7, con: 13, gana: "con" });
  expect(p.tabla[3]![7]).toBe(13);
  expect(p.leidas).toEqual([
    [2, 7],
    [2, 4],
  ]);
});

test("the rule walks a cell that does not fit, and both cases", () => {
  const pasos = trazarRegla(LECCION);
  expect(pasos.some((p) => p.linea === "no-cabe" && p.c === 2)).toBe(true);
  expect(pasos.some((p) => p.comparar?.gana === "sin")).toBe(true);
  expect(pasos.some((p) => p.comparar?.gana === "con")).toBe(true);
  for (const e of AZAR) expect(trazarRegla(e).length).toBeGreaterThan(1);
});

test("each row is the row above against its copy, moved", () => {
  for (const e of AZAR) {
    const t = resolver(e);
    const pasos = trazarSombra(e);
    expect(pasos.at(-1)!.tabla).toEqual(t);
    for (const p of pasos.filter((x) => x.copia === "movida")) {
      const { peso, valor } = e.objetos[p.i - 1]!;
      for (let c = peso; c <= e.W; c += 1)
        expect(t[p.i]![c]).toBe(
          Math.max(t[p.i - 1]![c]!, t[p.i - 1]![c - peso]! + valor),
        );
    }
  }
});

test("the proof stands on real selections of the table", () => {
  const pasos = trazarPrueba(LECCION);
  const lleva = pasos.find((p) => p.linea === "lleva")!;
  expect(lleva.c).toBe(7);
  expect(lleva.dentro).toEqual([1, 2]);
  expect(lleva.resaltar).toEqual([2]);
  const fin = pasos.at(-1)!;
  expect(fin.texto).toContain("32 de 32");
});

test("a single row needs c going down: the lesson's numbers", () => {
  const e = crearEntrada(6, [[2, 5]]);
  expect(resolverFila(e, "sube")).toEqual([0, 0, 5, 5, 10, 10, 15]);
  expect(resolverFila(e, "baja")).toEqual([0, 0, 5, 5, 5, 5, 5]);
  const sube = trazarFila(e, "sube").filter((p) => p.linea === "escribe");
  expect(sube.at(-1)!.pila[6]).toEqual([0, 0, 0]);
  expect(sube.at(-1)!.repetida).toBe(true);
  const baja = trazarFila(e, "baja").filter((p) => p.linea === "escribe");
  expect(baja.map((p) => p.c)).toEqual([6, 5, 4, 3, 2]);
  expect(baja.every((p) => !p.repetida)).toBe(true);
});

test("going down always equals the full table, and no object repeats", () => {
  for (const e of AZAR) {
    expect(resolverFila(e, "baja")).toEqual(resolver(e).at(-1)!);
    for (const p of trazarFila(e, "baja")) expect(p.repetida).toBe(false);
  }
});

test("going up never loses value, and its question hides the write", () => {
  const e = crearEntrada(6, [[2, 5]]);
  const p = trazarFila(e, "sube").find((x) => x.pregunta)!;
  expect(p.c).toBe(4);
  expect(p.v[4]).toBe(0);
  expect(p.pregunta!.respuesta).toBe("10");
  for (const a of AZAR) {
    const sube = resolverFila(a, "sube");
    const baja = resolverFila(a, "baja");
    for (let c = 0; c <= a.W; c += 1)
      expect(sube[c]!).toBeGreaterThanOrEqual(baja[c]!);
  }
});

test("the cells are counted by running the table", () => {
  expect(medirCeldas(30, 1000).celdas).toBe(31031);
  expect(medirCeldas(3, 7).celdas).toBe(32);
});

test("the question of the costs comes before the point it asks about", () => {
  const pasos = trazarCifras(30, 1000);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.W).toBe(10000);
  expect(pasos[k]!.hasta).toBe(2);
  expect(pasos[k + 1]!.W).toBe(100000);
  expect(pasos[k]!.pregunta!.respuesta).toBe("3 100 000");
  expect(pasos[k]!.pregunta!.opciones).toContain("3 100 000");
});

test("a formula that forgets capacity can even return what does not fit", () => {
  const e = crearEntrada(3, [
    [2, 4],
    [5, 9],
  ]);
  const fin = trazarCorto(e).at(-1)!;
  expect(fin.dentro).toEqual([1]);
  expect(fin.texto).toContain("ni cabe");
});

test("the table of costs comes out of the measured run", () => {
  const pasos = trazarCifras(30, 1000);
  const medidos = pasos.filter((p) => p.linea === "mide");
  expect(medidos[0]!.celdasW).toBe(31031);
  expect(medidos.at(-1)!.celdasW).toBe(31000031);
  expect(medidos.at(-1)!.celdasN).toBe(34034);
  const fin = pasos.at(-1)!;
  expect(fin.celdasW).toBe(31 * 1_000_000_000_001);
  expect(fin.tiempo).toBe("8,6 horas");
  expect(fin.textoCeldas).toBe("≈ 3 · 10¹³");
  expect(fin.textoW).toBe("10¹²");
  expect(medidos[0]!.tiempo).toBe("31 µs");
});

test("durations read in the unit a person uses", () => {
  expect(duracion(50)).toBe("50 ns");
  expect(duracion(2.5e6)).toBe("2,5 ms");
  expect(duracion(9e10)).toBe("1,5 min");
  expect(duracion(3.1e13)).toBe("8,6 horas");
});

test("the input reads capacity first, then weight and value", () => {
  const l = leerMochila("7: 5 10, 4 7, 3 6");
  expect(l.ok).toBe(true);
  if (l.ok) expect(l.entrada).toEqual(LECCION);
  expect(leerMochila("10: 6/7; 5/5").ok).toBe(true);
});

test("the input explains what is wrong", () => {
  const error = (t: string, o = {}) => {
    const l = leerMochila(t, o);
    return l.ok ? "" : l.error;
  };
  expect(error("5 10, 4 7")).toContain("dos puntos");
  expect(error("0: 5 10")).toContain("capacidad");
  expect(error("99: 5 10")).toContain("capacidad");
  expect(error("7: 5")).toContain("peso y valor");
  expect(error("7: a 10")).toContain("«a 10»");
  expect(error("7:")).toContain("al menos");
  expect(error("7: 1 1, 1 1, 1 1, 1 1, 1 1, 1 1")).toContain("Caben hasta 5");
  expect(error("7: 0 10")).toContain("peso");
  expect(error("7: 5 0")).toContain("valor");
  expect(error("12: 9 1, 9 1, 9 1", { sumaMax: 20 })).toContain("20");
});

test("names read as a person says them", () => {
  expect(nombreSeleccion([])).toBe("Nada");
  expect(nombreSeleccion([0])).toBe("El objeto 1");
  expect(nombreSeleccion([2, 1])).toBe("Los objetos 2 y 3");
  expect(nombreSeleccion([0, 2, 3])).toBe("Los objetos 1, 3 y 4");
  expect(miles(31031)).toBe("31 031");
});
