import { expect, test } from "bun:test";
import type { Grafo } from "./alg-grafo";
import {
  CIUDADES,
  EMPATES,
  LEJANA,
  TRIANGULO,
  altoBosque,
  altura,
  alturaMayor,
  arbolDeCaminos,
  arbolMinimo,
  arbolesCompleto,
  arbolesDeExpansion,
  clave,
  colocarBosque,
  colocarCorte,
  cruzan,
  distanciasPorArbol,
  distanciasReales,
  enAlgunMinimo,
  grupos,
  juzgarArbol,
  ladoInicial,
  leerGrafo,
  leerPares,
  leerTendido,
  lugaresDe,
  medirFusion,
  medirUF,
  ordenar,
  paresDe,
  peorMenor,
  peorPrimera,
  pesoDe,
  tramo,
  trazarCaminos,
  trazarCanje,
  trazarCorte,
  trazarFind,
  trazarFusion,
  trazarJuzgar,
  trazarKruskal,
  trazarLista,
  trazarMano,
  trazarMezcla,
  trazarPrim,
  trazarUF,
  verEntrada,
} from "./expansion-minima";

const caja = (ancho: number, alto: number) => ({ ancho, alto, radio: 22 });

test("the lesson's six cities weigh 13, with these five edges", () => {
  expect(pesoDe(arbolMinimo(CIUDADES))).toBe(13);
  expect(arbolMinimo(CIUDADES).map(tramo)).toEqual([
    "0–2",
    "1–2",
    "3–4",
    "4–5",
    "1–3",
  ]);
  expect(pesoDe(arbolMinimo(TRIANGULO))).toBe(4);
});

test("listing every tree finds the same minimum as Kruskal", () => {
  for (const g of [CIUDADES, EMPATES, LEJANA, TRIANGULO]) {
    const pesos = arbolesDeExpansion(g).map(pesoDe);
    expect(Math.min(...pesos)).toBe(pesoDe(arbolMinimo(g)));
    for (const t of arbolesDeExpansion(g)) {
      expect(t.length).toBe(g.vertices.length - 1);
      expect(grupos(g.vertices, t).length).toBe(1);
    }
  }
});

test("a complete graph of 30 vertices has more than 10⁴⁰ spanning trees", () => {
  expect(arbolesCompleto(6)).toBe(1296n);
  expect(arbolesCompleto(30) > 10n ** 40n).toBe(true);
  expect(
    arbolesDeExpansion({
      vertices: ["a", "b", "c", "d"],
      dirigido: false,
      aristas: [
        { a: "a", b: "b" },
        { a: "a", b: "c" },
        { a: "a", b: "d" },
        { a: "b", b: "c" },
        { a: "b", b: "d" },
        { a: "c", b: "d" },
      ],
    }).length,
  ).toBe(16);
});

test("a student's graph must be connected, and it says what is missing", () => {
  const roto = leerGrafo("a-b 1, c-d 2");
  expect(roto.ok).toBe(false);
  if (!roto.ok) expect(roto.error).toContain("{a, b}");
  expect(leerGrafo("a-b 1, b-c 2").ok).toBe(true);
  expect(leerGrafo("a-b").ok).toBe(false);
  expect(leerGrafo("a-b 0").ok).toBe(false);
});

test("the cycle of a hand-laid network is found, and its dearest edge", () => {
  const arbol = arbolMinimo(CIUDADES);
  expect(leerTendido(CIUDADES, arbol).esArbol).toBe(true);
  expect(leerTendido(CIUDADES, arbol).ciclo).toEqual([]);
  const pasos = trazarMano(CIUDADES);
  const ciclo = pasos.find((p) => p.fase === "guion")!.elegidas!;
  const t = leerTendido(CIUDADES, ciclo);
  expect(t.ciclo.length).toBe(3);
  expect(tramo(t.masCara!)).toBe("0–1");
  expect(pasos[1]!.pregunta!.respuesta).toBe("5");
});

test("in every cut of the map, the cheapest edge across is in a best tree", () => {
  const vs = CIUDADES.vertices;
  for (let mascara = 1; mascara < 2 ** vs.length - 1; mascara += 1) {
    const lado = new Set(vs.filter((_, i) => mascara & (1 << i)));
    const lista = cruzan(CIUDADES, lado);
    expect(lista.length).toBeGreaterThan(0);
    expect(enAlgunMinimo(CIUDADES, lista[0]!)).toBe(true);
  }
});

test("the cut's trace asks for the cheapest edge and then shows it", () => {
  const pasos = trazarCorte(CIUDADES, new Set(["0", "1", "2"]));
  const pregunta = pasos.findIndex((p) => p.pregunta);
  expect(pasos[pregunta]!.pregunta!.respuesta).toBe("1–3");
  expect(pasos[pregunta]!.e).toBeUndefined();
  expect(pasos.at(-1)!.enMinimo).toBe(true);
  expect(
    trazarCorte(CIUDADES, new Set(["0"]), false).some((p) => p.pregunta),
  ).toBe(false);
});

test("the exchange keeps a tree and never makes it heavier, on every cut", () => {
  const vs = CIUDADES.vertices;
  for (const partida of ["ligero", "pesado"] as const)
    for (let mascara = 1; mascara < 2 ** vs.length - 1; mascara += 1) {
      const lado = new Set(vs.filter((_, i) => mascara & (1 << i)));
      const pasos = trazarCanje(CIUDADES, lado, partida);
      const fin = pasos.at(-1)!;
      if (fin.fase === "puente") continue;
      const antes = pasos[0]!;
      expect(grupos(vs, fin.arbol).length).toBe(1);
      expect(fin.arbol.length).toBe(vs.length - 1);
      expect(fin.peso).toBeLessThanOrEqual(antes.peso);
      expect(fin.peso).toBe(pesoDe(fin.arbol));
      expect(fin.arbol.map(clave)).toContain(clave(fin.e));
      expect(antes.arbol.map(clave)).not.toContain(clave(fin.e));
      const f = fin.f!;
      expect(lado.has(f.a)).not.toBe(lado.has(f.b));
      expect(fin.e.peso!).toBeLessThanOrEqual(f.peso!);
    }
});

test("the exchange of the first cut goes from 16 to 13", () => {
  const pasos = trazarCanje(CIUDADES, new Set(["0", "1", "2"]));
  expect(pasos[0]!.peso).toBe(16);
  expect(pasos.at(-1)!.peso).toBe(13);
  expect(tramo(pasos.at(-1)!.f!)).toBe("2–3");
  expect(pasos.find((p) => p.fase === "ciclo")!.ciclo.length).toBe(3);
});

test("an edge no tree can do without has nothing to exchange", () => {
  const l = leerGrafo("a-b 1, b-c 2, a-c 3, c-d 4");
  if (!l.ok) throw new Error(l.error);
  const pasos = trazarCanje(l.grafo, new Set(["d"]));
  expect(pasos.length).toBe(1);
  expect(pasos[0]!.fase).toBe("puente");
});

test("Kruskal decides as the lesson's table, row by row", () => {
  const pasos = trazarKruskal(CIUDADES);
  expect(pasos[0]!.orden.map(tramo)).toEqual([
    "0–2",
    "1–2",
    "3–4",
    "4–5",
    "0–1",
    "1–3",
    "3–5",
    "2–3",
    "2–4",
  ]);
  const fin = pasos.at(-1)!;
  expect(fin.veredictos).toEqual([
    "acepta",
    "acepta",
    "acepta",
    "acepta",
    "rechaza",
    "acepta",
    "rechaza",
    "rechaza",
    "rechaza",
  ]);
  expect(fin.peso).toBe(13);
  expect(fin.arbol.length).toBe(5);
  const rechazo = pasos.find((p) => p.fase === "rechaza")!;
  expect(rechazo.trozos.map((t) => t.join())).toEqual(["0,1,2", "3,4,5"]);
  expect(rechazo.ciclo.map(tramo)).toEqual(["0–2", "1–2"]);
});

test("every accepted edge is the cheapest across its cut", () => {
  for (const g of [CIUDADES, EMPATES, LEJANA])
    for (const p of trazarKruskal(g, { corte: true })) {
      if (p.fase !== "acepta") continue;
      const x = p.orden[p.k]!;
      expect(p.cruzan.length).toBeGreaterThan(0);
      expect(x.peso).toBe(p.cruzan[0]!.peso);
      expect(p.cruzan.map(clave)).toContain(clave(x));
    }
});

test("a question of Kruskal holds its step, with the verdict still pending", () => {
  const pasos = trazarKruskal(CIUDADES, { preguntar: true });
  const q = pasos.filter((p) => p.pregunta);
  expect(q.map((p) => p.pregunta!.respuesta)).toEqual(["Rechaza", "Acepta"]);
  for (const p of q) expect(p.veredictos[p.k]).toBe("pendiente");
});

test("each error breaks what the lesson says it breaks", () => {
  const sinOrden = trazarKruskal(CIUDADES, { modo: "sin-ordenar" }).at(-1)!;
  expect(sinOrden.arbol.length).toBe(5);
  expect(sinOrden.peso).toBe(26);
  const sinCiclo = trazarKruskal(CIUDADES, { modo: "sin-ciclo" }).at(-1)!;
  expect(sinCiclo.arbol.length).toBe(9);
  expect(sinCiclo.peso).toBe(41);
});

test("a tree is judged by its weight, not by its edges", () => {
  const pasos = trazarJuzgar(EMPATES);
  expect(pasos[0]!.peso).toBe(11);
  const otro = pasos.find((p) => p.pregunta?.respuesta === "Sí")!;
  expect(otro.arbol.map(clave)).not.toEqual(pasos[0]!.arbol.map(clave));
  expect(juzgarArbol(EMPATES, otro.arbol).esMinimo).toBe(true);
  const cortos = pasos.find((p) => p.pregunta?.respuesta === "No")!;
  const j = juzgarArbol(EMPATES, cortos.arbol);
  expect(j.esArbol).toBe(true);
  expect(j.esMinimo).toBe(false);
  expect(pasos.at(-1)!.libre).toBe(true);
  expect(juzgarArbol(CIUDADES, CIUDADES.aristas.slice(0, 2)).conecta).toBe(
    false,
  );
  expect(juzgarArbol(CIUDADES, CIUDADES.aristas).esArbol).toBe(false);
});

const ciudadesUF = () => {
  const { nombres, pares } = paresDe(CIUDADES, ordenar(CIUDADES));
  return trazarUF(nombres, pares, { detalle: "arista" });
};

test("union-find writes the lesson's array, row by row", () => {
  const filas = ciudadesUF();
  const esperado = [
    [0, 1, 2, 3, 4, 5],
    [0, 1, 0, 3, 4, 5],
    [0, 0, 0, 3, 4, 5],
    [0, 0, 0, 3, 3, 5],
    [0, 0, 0, 3, 3, 3],
    [0, 0, 0, 3, 3, 3],
    [0, 0, 0, 0, 3, 3],
    [0, 0, 0, 0, 3, 0],
    [0, 0, 0, 0, 3, 0],
    [0, 0, 0, 0, 0, 0],
  ];
  expect(filas.slice(0, 10).map((f) => [...f.padre])).toEqual(esperado);
  expect(filas[6]!.rango[0]).toBe(2);
  expect(filas[3]!.rango[3]).toBe(1);
});

test("a rejected edge still compresses, and says so", () => {
  const filas = ciudadesUF();
  expect(filas[7]!.escritas).toEqual([5]);
  expect(filas[7]!.texto).toContain("rechaza");
  expect(filas[8]!.escritas).toEqual([]);
  expect(filas[9]!.escritas).toEqual([4]);
});

test("the fine trace ends on the same forest as the table", () => {
  const { nombres, pares } = paresDe(CIUDADES, ordenar(CIUDADES));
  const fino = trazarUF(nombres, pares);
  expect(fino.at(-1)!.padre).toEqual(ciudadesUF().at(-1)!.padre);
  expect(fino.some((p) => p.fase === "comprime")).toBe(true);
  expect(fino.at(-1)!.uniones).toBe(5);
});

test("rank keeps a chain flat, and without it the tree grows", () => {
  const l = leerPares("0-1, 1-2, 2-3, 3-4, 4-5");
  if (!l.ok) throw new Error(l.error);
  const sin = trazarUF(l.nombres, l.pares, { rango: false, compresion: false });
  const con = trazarUF(l.nombres, l.pares, { rango: true, compresion: false });
  expect(altura(sin.at(-1)!.padre)).toBe(5);
  expect(altura(con.at(-1)!.padre)).toBe(1);
  expect(alturaMayor(sin)).toBe(5);
});

test("rank never passes log₂ V, on any order of a small run", () => {
  for (const V of [8, 64, 500]) {
    const nombres = Array.from({ length: V }, (_, i) => String(i));
    const pares: [number, number][] = [];
    for (let t = 1; t < V; t *= 2)
      for (let i = 0; i + t < V; i += 2 * t) pares.push([i, i + t]);
    const fin = trazarUF(nombres, pares, {
      compresion: false,
      detalle: "arista",
    }).at(-1)!;
    expect(Math.max(...fin.rango)).toBeLessThanOrEqual(
      Math.floor(Math.log2(V)),
    );
    expect(altura(fin.padre)).toBeLessThanOrEqual(Math.floor(Math.log2(V)));
  }
});

test("a find flattens its path, and the next one takes a single hop", () => {
  const nombres = ["0", "1", "2", "3", "4", "5"];
  const padre = [1, 2, 3, 4, 5, 5];
  const uno = trazarFind(nombres, padre, [0, 0, 0, 0, 0, 0], 0, true, true);
  const fin = uno.at(-1)!;
  expect(fin.saltosFind).toBe(5);
  expect(fin.padre).toEqual([5, 5, 5, 5, 5, 5]);
  expect(uno.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("5");
  const dos = trazarFind(nombres, fin.padre, fin.rango, 0, true);
  expect(dos.at(-1)!.saltosFind).toBe(1);
  const sin = trazarFind(nombres, padre, [0, 0, 0, 0, 0, 0], 0, false);
  expect(sin.at(-1)!.padre).toEqual(padre);
});

test("the forest stays inside the stage at a phone's width", () => {
  const padre = [1, 2, 3, 4, 5, 5];
  const nombres = ["0", "1", "2", "3", "4", "5"];
  const prof = altura(padre);
  const c = caja(319, altoBosque(prof, 22));
  for (const f of [
    padre,
    [0, 1, 2, 3, 4, 5],
    [0, 0, 0, 3, 3, 3],
    [5, 5, 5, 5, 5, 5],
  ]) {
    const lugares = Object.values(colocarBosque(f, nombres, c));
    expect(lugares.length).toBe(6);
    for (const p of lugares) {
      expect(p.x - 22).toBeGreaterThanOrEqual(0);
      expect(p.x + 22).toBeLessThanOrEqual(319);
      expect(p.y + 22).toBeLessThanOrEqual(c.alto);
    }
    for (const p of lugares)
      for (const q of lugares)
        if (p !== q)
          expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThanOrEqual(44);
  }
});

test("the array of labels costs what the lesson counts", () => {
  const l = leerPares("0-1, 1-2, 2-3, 3-4, 4-5");
  if (!l.ok) throw new Error(l.error);
  const primera = trazarLista(l.nombres, l.pares, "primera").at(-1)!;
  expect(primera.escrituras).toBe(15);
  expect(primera.lecturas).toBe(10);
  expect(Math.max(...primera.cambios)).toBe(5);
  const menor = trazarLista(l.nombres, l.pares, "menor").at(-1)!;
  expect(menor.escrituras).toBe(5);
});

test("the costs of the lesson's table come out of real runs", () => {
  expect(peorPrimera(2000)).toBe(1_999_000);
  expect(peorMenor(2000)).toBe(10_864);
  const c = medirFusion(2000, 50_000);
  expect(c.primera).toBe(2_099_000);
  expect(c.menor).toBe(110_864);
  expect(c.cota).toBe(1_000_000);
  expect(c.medido).toBeLessThan(c.cota);
  expect(medirUF(2000, 50_000, true)).toBeLessThan(
    medirUF(2000, 50_000, false),
  );
});

test("the cost trace reveals one bar at a time and asks before the third", () => {
  const pasos = trazarFusion(2000, 50_000);
  expect(pasos.map((p) => p.hasta)).toEqual([1, 2, 2, 3, 4]);
  const q = pasos[2]!;
  expect(q.pregunta!.respuesta).toBe("La lista que reetiqueta el menor");
});

test("Prim's queue is the lesson's table, turn by turn", () => {
  const pasos = trazarPrim(CIUDADES, "0");
  expect(pasos[0]!.cola.map(verEntrada)).toEqual(["(1, 2)", "(4, 1)"]);
  const alEmpezar = (v: number) => {
    const antes = pasos.filter((p) => p.vuelta === v - 1).at(-1)!;
    return antes.cola.map(verEntrada);
  };
  expect(alEmpezar(2)).toEqual(["(2, 1)", "(4, 1)", "(8, 3)", "(10, 4)"]);
  expect(alEmpezar(3)).toEqual(["(4, 1)", "(5, 3)", "(8, 3)", "(10, 4)"]);
  expect(alEmpezar(4)).toEqual(["(5, 3)", "(8, 3)", "(10, 4)"]);
  expect(alEmpezar(5)).toEqual(["(2, 4)", "(6, 5)", "(8, 3)", "(10, 4)"]);
  expect(alEmpezar(6)).toEqual(["(3, 5)", "(6, 5)", "(8, 3)", "(10, 4)"]);
  expect(alEmpezar(7)).toEqual(["(6, 5)", "(8, 3)", "(10, 4)"]);
  const fin = pasos.at(-1)!;
  expect(fin.vuelta).toBe(9);
  expect(fin.descartadas).toBe(4);
  expect(fin.arbol.map(tramo)).toEqual(["0–2", "1–2", "1–3", "3–4", "4–5"]);
  expect(pesoDe(fin.arbol)).toBe(13);
});

test("Prim and Kruskal weigh the same from every origin", () => {
  for (const g of [CIUDADES, EMPATES, LEJANA, TRIANGULO])
    for (const s of g.vertices) {
      const fin = trazarPrim(g, s).at(-1)!;
      expect(pesoDe(fin.arbol)).toBe(pesoDe(arbolMinimo(g)));
      expect(fin.arbol.length).toBe(g.vertices.length - 1);
      expect(fin.roto).toBe(false);
    }
});

test("Prim keeps one piece from the first turn to the last", () => {
  for (const p of trazarPrim(CIUDADES, "0"))
    expect(p.trozos.filter((t) => t.includes("0"))[0]).toEqual(
      expect.arrayContaining([...p.dentro]),
    );
});

test("the exercise's order comes out of the tie-break", () => {
  const fin = trazarPrim(LEJANA, "0").at(-1)!;
  expect(fin.arbol.map(tramo)).toEqual(["0–1", "1–2", "1–3", "3–4", "4–5"]);
  expect(pesoDe(fin.arbol)).toBe(16);
});

test("the index keeps one entry per vertex; the check keeps it a tree", () => {
  const indice = trazarPrim(CIUDADES, "0", { modo: "indice" }).at(-1)!;
  expect(indice.maxCola).toBeLessThan(6);
  expect(indice.descartadas).toBe(0);
  expect(pesoDe(indice.arbol)).toBe(13);
  const perezoso = trazarPrim(CIUDADES, "0").at(-1)!;
  expect(perezoso.maxCola).toBeGreaterThanOrEqual(indice.maxCola);
  const roto = trazarPrim(CIUDADES, "0", { modo: "sin-comprobar" }).at(-1)!;
  expect(roto.roto).toBe(true);
  expect(roto.arbol.length).toBeGreaterThan(5);
});

test("the mix-up takes an edge far from the tree and may not connect", () => {
  const pasos = trazarMezcla(LEJANA, "0");
  expect(pasos.find((p) => p.fase === "fuera")!.foco).toBeDefined();
  expect(tramo(pasos[1]!.foco!)).toBe("1–2");
  const ciudades = trazarMezcla(CIUDADES, "0").at(-1)!;
  expect(grupos(CIUDADES.vertices, ciudades.arbol).length).toBe(2);
  expect(ciudades.roto).toBe(true);
});

test("the triangle separates a cheap tree from short trips", () => {
  const minimo = arbolMinimo(TRIANGULO);
  expect(distanciasPorArbol(TRIANGULO, minimo, "1")).toEqual({
    "0": 2,
    "1": 0,
    "2": 2,
  });
  expect(distanciasPorArbol(TRIANGULO, minimo, "0")).toEqual({
    "0": 0,
    "1": 2,
    "2": 4,
  });
  expect(distanciasReales(TRIANGULO, "0")).toEqual({ "0": 0, "1": 2, "2": 3 });
  expect(pesoDe(arbolDeCaminos(TRIANGULO, "0"))).toBe(5);
  const pasos = trazarCaminos(TRIANGULO, "0");
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("4");
  expect(trazarCaminos(TRIANGULO, "1", false).at(-1)!.texto).toContain(
    "Coinciden",
  );
  expect(trazarCaminos(TRIANGULO, "0", false).some((p) => p.pregunta)).toBe(
    false,
  );
});

const distancia = (
  p: { x: number; y: number },
  u: { x: number; y: number },
  w: { x: number; y: number },
) => {
  const [dx, dy] = [w.x - u.x, w.y - u.y];
  const t = Math.max(
    0,
    Math.min(
      1,
      ((p.x - u.x) * dx + (p.y - u.y) * dy) / (dx * dx + dy * dy || 1),
    ),
  );
  return Math.hypot(p.x - (u.x + t * dx), p.y - (u.y + t * dy));
};

const cortesDe = (g: Grafo) => {
  const vs = g.vertices;
  return Array.from(
    { length: 2 ** vs.length - 2 },
    (_, k) => new Set(vs.filter((_, i) => (k + 1) & (1 << i))),
  );
};

test("at 319 px each side of every cut fits on its half, with no vertex on an edge", () => {
  const c = caja(319, 380);
  for (const lado of cortesDe(CIUDADES)) {
    const p = colocarCorte(CIUDADES, lado, c);
    for (const v of CIUDADES.vertices) {
      const q = p[v]!;
      expect(q.x - 22).toBeGreaterThanOrEqual(0);
      expect(q.x + 22).toBeLessThanOrEqual(319);
      expect(q.y + 22).toBeLessThanOrEqual(380);
      expect(q.x < 319 / 2).toBe(lado.has(v));
      for (const w of CIUDADES.vertices)
        if (v !== w)
          expect(Math.hypot(q.x - p[w]!.x, q.y - p[w]!.y)).toBeGreaterThan(44);
    }
    for (const x of CIUDADES.aristas)
      for (const v of CIUDADES.vertices)
        if (v !== x.a && v !== x.b)
          expect(distancia(p[v]!, p[x.a]!, p[x.b]!)).toBeGreaterThan(26);
  }
});

test("the labels of the edges that cross the first cuts stay apart at 319 px", () => {
  const c = caja(319, 380);
  const lado = ladoInicial(CIUDADES);
  const p = colocarCorte(CIUDADES, lado, c);
  const medios = cruzan(CIUDADES, lado).map((x) => ({
    x: (p[x.a]!.x + p[x.b]!.x) / 2,
    y: (p[x.a]!.y + p[x.b]!.y) / 2,
  }));
  for (const u of medios)
    for (const w of medios)
      if (u !== w) expect(Math.abs(u.y - w.y)).toBeGreaterThan(22);
});

test("the known maps keep their halos on a phone's stage", () => {
  for (const g of [CIUDADES, LEJANA, TRIANGULO, EMPATES]) {
    const lugares = lugaresDe(g)(caja(319, 268));
    for (const p of Object.values(lugares)) {
      expect(p.x - 26).toBeGreaterThanOrEqual(0);
      expect(p.x + 26).toBeLessThanOrEqual(319);
    }
  }
});

test("every trace holds on any connected graph, and every question has its answer", () => {
  const textos = [
    "a-b 1",
    "a-b 3, b-c 1, c-d 4, d-e 1, e-a 5",
    "a-b 1, b-c 2, c-d 3, d-e 4, e-f 5, f-g 6, g-h 7",
    "a-b 1, a-c 1, a-d 1, b-c 1, b-d 1, c-d 1",
  ];
  for (const texto of textos) {
    const l = leerGrafo(texto);
    if (!l.ok) throw new Error(l.error);
    const g = l.grafo;
    const lado = ladoInicial(g);
    const s = g.vertices[0]!;
    const { nombres, pares } = paresDe(g, ordenar(g));
    const trazas: {
      pregunta?: { opciones: readonly string[]; respuesta: string } | undefined;
    }[][] = [
      trazarMano(g),
      trazarCorte(g, lado),
      trazarCanje(g, lado),
      trazarCanje(g, lado, "pesado"),
      trazarKruskal(g, { preguntar: true, corte: true }),
      trazarKruskal(g, { modo: "sin-ordenar" }),
      trazarKruskal(g, { modo: "sin-ciclo" }),
      trazarJuzgar(g),
      trazarUF(nombres, pares, { preguntar: true }),
      trazarUF(nombres, pares, { preguntar: true, detalle: "arista" }),
      trazarLista(nombres, pares, "primera", true),
      trazarLista(nombres, pares, "menor", true),
      trazarPrim(g, s, { preguntar: true }),
      trazarPrim(g, s, { modo: "indice" }),
      trazarPrim(g, s, { modo: "sin-comprobar" }),
      trazarMezcla(g, s),
      trazarCaminos(g, s),
      trazarFusion(g.vertices.length, g.aristas.length),
    ];
    for (const pasos of trazas) {
      expect(pasos.length).toBeGreaterThan(0);
      for (const { pregunta } of pasos)
        if (pregunta) {
          expect(pregunta.opciones).toContain(pregunta.respuesta);
          expect(new Set(pregunta.opciones).size).toBe(
            pregunta.opciones.length,
          );
        }
    }
  }
});
