import { expect, test } from "bun:test";
import { leerAristas, type Grafo } from "./alg-grafo";
import { caminosSimples } from "./bfs";
import {
  ANCHO_NOTA,
  CICLO_SUELTO,
  FILA_IDA,
  FILA_VUELTA,
  RESGUARDO,
  RESUELTO,
  SIN_ALCANCE,
  SUMA,
  TRAMPA,
  colocarSeguro,
  conPesoEnCiclo,
  correrLosCuatro,
  cotas,
  cuentas,
  divisas,
  dijkstraConFijados,
  medirRecta,
  pesoDeTasa,
  rasgosDe,
  recomendar,
  resolver,
  trazarConstante,
  trazarCuentas,
  trazarElegir,
  trazarPasadas,
  trazarTarde,
  trazarVueltas,
  vector,
  type Valor,
} from "./caminos-con-negativos";

const grafo = (texto: string): Grafo => {
  const l = leerAristas(texto, { dirigido: true, pesos: "si" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

const pesoDeCamino = (g: Grafo, c: readonly string[]) =>
  c.slice(1).reduce((s, v, i) => {
    const a = g.aristas.find((x) => x.a === c[i] && x.b === v)!;
    return s + a.peso!;
  }, 0);

const fuerzaBruta = (g: Grafo, s: string) =>
  Object.fromEntries(
    g.vertices.map((v) => {
      const pesos = caminosSimples(g, s, v).map((c) => pesoDeCamino(g, c));
      return [v, v === s ? 0 : pesos.length ? Math.min(...pesos) : null];
    }),
  ) as Record<string, Valor>;

const cicloAlcanzable = (g: Grafo, s: string) => {
  const alcanzados = new Set(
    g.vertices.filter((v) => caminosSimples(g, s, v).length),
  );
  return g.aristas.some(
    (x) =>
      alcanzados.has(x.b) &&
      caminosSimples(g, x.b, x.a).some((c) => pesoDeCamino(g, c) + x.peso! < 0),
  );
};

const azar = (semilla: number) => {
  let x = semilla;
  return (n: number) => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return Math.floor(x / 65536) % n;
  };
};

const aleatorio = (semilla: number) => {
  const r = azar(semilla);
  const n = 3 + r(4);
  const vistas = new Set<string>();
  const tramos: string[] = [];
  for (let k = 0; k < 12; k += 1) {
    const [u, v] = [r(n), r(n)];
    if (u === v || vistas.has(`${u}|${v}`)) continue;
    vistas.add(`${u}|${v}`);
    tramos.push(`${u}->${v} ${r(12) - 4}`);
  }
  return grafo([...tramos, "0"].join(", "));
};

test("the lesson's worked graph, round by round", () => {
  const r = resolver(RESUELTO, { origen: "0" });
  expect(r.filas.map((f) => vector(RESUELTO, f.d))).toEqual([
    "[0, 4, 7, 11, 9]",
    "[0, 4, 7, 9, 7]",
    "[0, 4, 7, 9, 7]",
    "[0, 4, 7, 9, 7]",
  ]);
  expect(r.conCambios).toBe(2);
  expect(r.miradas).toBe(28);
});

test("the first round of the worked graph, edge by edge", () => {
  const pasos = trazarPasadas(RESUELTO, { origen: "0" }).filter(
    (p) => p.pasada === 1 && p.arista && p.fase !== "mira",
  );
  expect(pasos.map((p) => vector(RESUELTO, p.d))).toEqual([
    "[0, 6, nada, nada, nada]",
    "[0, 6, 7, nada, nada]",
    "[0, 6, 7, 11, nada]",
    "[0, 4, 7, 11, nada]",
    "[0, 4, 7, 11, nada]",
    "[0, 4, 7, 11, 9]",
    "[0, 4, 7, 11, 9]",
  ]);
  expect(pasos.map((p) => p.fase === "mejora")).toEqual([
    true,
    true,
    true,
    true,
    false,
    true,
    false,
  ]);
});

test("a round without changes ends the run when asked to", () => {
  const r = resolver(RESUELTO, { origen: "0", parar: true });
  expect(r.filas.length).toBe(3);
  expect(r.miradas).toBe(21);
  expect(r.d).toEqual(resolver(RESUELTO, { origen: "0" }).d);
});

test("how many rounds change something depends on the order", () => {
  expect(resolver(FILA_IDA, { origen: "0" }).conCambios).toBe(1);
  expect(resolver(FILA_VUELTA, { origen: "0" }).conCambios).toBe(4);
  expect(vector(FILA_IDA, resolver(FILA_IDA, { origen: "0" }).d)).toBe(
    vector(FILA_VUELTA, resolver(FILA_VUELTA, { origen: "0" }).d),
  );
});

test("the exercise's orders count the rounds its answer says", () => {
  const a = "0->1 4, 1->2 -2, 2->3 -3, 1->3 3, 3->4 -1, 4->5 2";
  const b = "4->5 2, 3->4 -1, 2->3 -3, 1->3 3, 1->2 -2, 0->1 4";
  expect(resolver(grafo(a), { origen: "0" }).conCambios).toBe(1);
  expect(resolver(grafo(b), { origen: "0" }).conCambios).toBe(5);
  expect(vector(grafo(a), resolver(grafo(b), { origen: "0" }).d)).toBe(
    "[0, 4, 2, −1, −2, 0]",
  );
});

test("the lesson's cycle: round 4 still improves", () => {
  const g = conPesoEnCiclo(-4);
  const r = resolver(g, { origen: "0", comprobar: true });
  expect(r.filas.map((f) => vector(g, f.d))).toEqual([
    "[0, 4, 7, 3]",
    "[0, 3, 6, 2]",
    "[0, 2, 5, 1]",
    "[0, 1, 4, 0]",
  ]);
  expect(r.filas.at(-1)!.comprobacion).toBe(true);
  expect(r.ciclo).toEqual(["1", "2", "3"]);
  expect(r.pesoCiclo).toBe(-1);
  expect(r.miradas).toBe(16);
});

test("a negative weight is not a negative cycle", () => {
  const r = resolver(conPesoEnCiclo(-1), { origen: "0", comprobar: true });
  expect(r.ciclo).toBeNull();
});

test("a cycle out of reach does not bother", () => {
  const r = resolver(CICLO_SUELTO, { origen: "0", comprobar: true });
  expect(r.ciclo).toBeNull();
  expect(r.d["3"]).toBeNull();
  expect(r.d["4"]).toBeNull();
  expect(r.d["5"]).toBeNull();
});

test("without the check the run says nothing is wrong", () => {
  const g = conPesoEnCiclo(-4);
  const fin = trazarPasadas(g, { origen: "0" }).at(-1)!;
  expect(fin.ciclo).toBeNull();
  expect(vector(g, fin.d)).toBe("[0, 2, 5, 1]");
  expect(fin.engano).toBe(true);
});

test("nothing is not a large number", () => {
  expect(resolver(SIN_ALCANCE, { origen: "0" }).d["3"]).toBeNull();
  const mal = resolver(SIN_ALCANCE, { origen: "0", nadaComo: 99 });
  expect(mal.d["3"]).toBe(96);
});

test("the run agrees with brute force on many graphs", () => {
  let sinCiclo = 0;
  let conCiclo = 0;
  for (let k = 1; k <= 400; k += 1) {
    const g = aleatorio(k);
    const r = resolver(g, { origen: "0", comprobar: true });
    expect(r.ciclo !== null, `grafo ${k}`).toBe(cicloAlcanzable(g, "0"));
    if (r.ciclo) {
      conCiclo += 1;
      expect(r.pesoCiclo).toBeLessThan(0);
      const c = [...r.ciclo, r.ciclo[0]!];
      expect(pesoDeCamino(g, c)).toBe(r.pesoCiclo!);
    } else {
      sinCiclo += 1;
      expect(r.d).toEqual(fuerzaBruta(g, "0"));
    }
  }
  expect(sinCiclo).toBeGreaterThan(50);
  expect(conCiclo).toBeGreaterThan(50);
});

test("after round k, d is at most the best path of k edges", () => {
  for (let k = 1; k <= 200; k += 1) {
    const g = aleatorio(k);
    for (const orden of [g, { ...g, aristas: [...g.aristas].reverse() }]) {
      const r = resolver(orden, { origen: "0" });
      for (const f of r.filas) expect(f.cumple, `grafo ${k}`).toBe(true);
    }
  }
});

test("the bound of a round is computed from the paths, not from the run", () => {
  const c = cotas(RESUELTO, "0", 3);
  expect(vector(RESUELTO, c[0]!)).toBe("[0, nada, nada, nada, nada]");
  expect(vector(RESUELTO, c[1]!)).toBe("[0, 6, 7, nada, nada]");
  expect(vector(RESUELTO, c[2]!)).toBe("[0, 4, 7, 11, 15]");
  expect(vector(RESUELTO, c[3]!)).toBe("[0, 4, 7, 9, 9]");
});

test("a held step keeps its answer out of the photo", () => {
  const pasos = trazarPasadas(RESUELTO, {
    origen: "0",
    preguntaArista: (pasada, a) => pasada === 1 && a.a === "2" && a.b === "1",
    preguntaPasada: (pasada) => pasada === 3,
  });
  const preguntas = pasos.filter((p) => p.pregunta);
  expect(preguntas.length).toBe(2);
  const arista = preguntas[0]!;
  expect(arista.fase).toBe("mira");
  expect(arista.d["1"]).toBe(6);
  expect(arista.pregunta!.respuesta).toBe("4");
  expect(arista.pregunta!.opciones).toContain("4");
  expect(arista.pregunta!.texto).not.toContain("= 4");
  const pasada = preguntas[1]!;
  expect(pasada.fase).toBe("antes");
  expect(pasada.filas.length).toBe(2);
  expect(pasada.pregunta!.respuesta).toBe("No");
});

test("a round told at once takes one step", () => {
  const pasos = trazarPasadas(RESUELTO, {
    origen: "0",
    detalle: (pasada) => pasada === 1,
  });
  expect(pasos.filter((p) => p.pasada === 2).length).toBe(1);
  expect(pasos.filter((p) => p.pasada === 1).length).toBe(8);
});

test("every step counts the edges it has looked at", () => {
  const pasos = trazarPasadas(RESUELTO, { origen: "0", comprobar: true });
  expect(pasos.at(-1)!.miradas).toBe(35);
  for (let i = 1; i < pasos.length; i += 1)
    expect(pasos[i]!.miradas).toBeGreaterThanOrEqual(pasos[i - 1]!.miradas);
});

test("Dijkstra fixes too soon on the smallest graph", () => {
  const r = dijkstraConFijados(TRAMPA, "0");
  expect(r.d["1"]).toBe(2);
  expect(r.tardias.map((a) => `${a.a}${a.b}`)).toEqual(["21"]);
  expect(resolver(TRAMPA, { origen: "0" }).d["1"]).toBe(1);
});

test("the story of the late shortcut", () => {
  const pasos = trazarTarde();
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("1");
  expect(q.fijados).toEqual(["0"]);
  const fin = pasos.at(-1)!;
  expect(fin.fijados).toEqual(["0", "1", "2"]);
  expect(fin.d["1"]).toBe(2);
  expect(fin.rutas.map((r) => r.total)).toEqual([2, 1]);
  expect(fin.rutas[1]!.gana).toBe(true);
  expect(q.rutas[1]!.tramos.length).toBe(1);
});

test("adding a constant changes which path wins", () => {
  const con3 = trazarConstante(3).at(-1)!;
  expect(con3.rutas.map((r) => [r.etiqueta, r.total])).toEqual([
    ["0, 1, 2, 3", 8],
    ["0, 3", 3],
  ]);
  expect(con3.dijkstra).toBe(3);
  expect(con3.real).toBe(-1);
  const sin = trazarConstante(0).at(-1)!;
  expect(sin.rutas.map((r) => r.total)).toEqual([-1, 0]);
  expect(sin.rutas[0]!.gana).toBe(true);
  expect(SUMA.aristas.length).toBe(4);
});

test("the constant's question names the path that wins", () => {
  const p = trazarConstante(1).find((x) => x.pregunta)!;
  expect(p.pregunta!.respuesta).toBe("0, 3");
  expect(p.c).toBe(0);
});

test("each turn of the cycle adds what the cycle weighs", () => {
  const caro = trazarVueltas(1);
  expect(caro.at(-1)!.suma).toBe(3);
  expect(caro.at(-1)!.vueltas).toBe(3);
  expect(caro.at(-1)!.rutas[1]!.total).toBe(3 + 3 * 3);
  expect(caro.at(-1)!.rutas[1]!.tramos.length).toBe(11);
  const barato = trazarVueltas(-4);
  expect(barato.at(-1)!.rutas[1]!.total).toBe(3 - 3 * 2);
  expect(barato.find((p) => p.pregunta)!.pregunta!.respuesta).toBe(
    "Más barato",
  );
  expect(trazarVueltas(-2).find((p) => p.pregunta)!.pregunta!.respuesta).toBe(
    "Igual",
  );
});

test("the question on a turn holds before the turn is on screen", () => {
  const p = trazarVueltas(1).find((x) => x.pregunta)!;
  expect(p.vueltas).toBe(0);
});

test("the two questions about a graph", () => {
  const sin = leerAristas("a->b, b->c", { dirigido: true });
  if (!sin.ok) throw new Error(sin.error);
  expect(rasgosDe(sin.grafo)).toEqual({ pesos: "sin", dag: true });
  expect(rasgosDe(grafo("a->b 2, b->a 2")).pesos).toBe("iguales");
  expect(rasgosDe(grafo("a->b 2, b->c 0, c->a 3"))).toEqual({
    pesos: "no-negativos",
    dag: false,
  });
  expect(rasgosDe(RESUELTO)).toEqual({ pesos: "negativos", dag: true });
});

test("the cheapest algorithm whose conditions hold", () => {
  expect(recomendar({ pesos: "sin", dag: true })).toBe("bfs");
  expect(recomendar({ pesos: "iguales", dag: false })).toBe("bfs");
  expect(recomendar({ pesos: "negativos", dag: true })).toBe("topologico");
  expect(recomendar({ pesos: "no-negativos", dag: true })).toBe("topologico");
  expect(recomendar({ pesos: "no-negativos", dag: false })).toBe("dijkstra");
  expect(recomendar({ pesos: "negativos", dag: false })).toBe("bellman-ford");
});

test("the four really run, and the wrong ones really miss", () => {
  const g = TRAMPA;
  const filas = correrLosCuatro(g, "0");
  const por = Object.fromEntries(filas.map((f) => [f.id, f]));
  expect(por["bellman-ford"]!.d!["1"]).toBe(1);
  expect(por["topologico"]!.d!["1"]).toBe(1);
  expect(por["topologico"]!.acierta).toBe(true);
  expect(por["dijkstra"]!.d!["1"]).toBe(2);
  expect(por["dijkstra"]!.acierta).toBe(false);
  expect(por["bfs"]!.d!["1"]).toBe(2);
  expect(por["bfs"]!.acierta).toBe(false);
});

test("the order does not exist with a cycle", () => {
  const filas = correrLosCuatro(conPesoEnCiclo(-1), "0");
  const topo = filas.find((f) => f.id === "topologico")!;
  expect(topo.d).toBeNull();
  expect(topo.puede).toBe(false);
});

test("with a negative cycle only Bellman-Ford tells the truth", () => {
  const filas = correrLosCuatro(conPesoEnCiclo(-4), "0");
  const bf = filas.find((f) => f.id === "bellman-ford")!;
  expect(bf.ciclo).toEqual(["1", "2", "3"]);
  expect(filas.find((f) => f.id === "dijkstra")!.acierta).toBe(false);
});

test("the choice walks from the cheapest to the most general", () => {
  const pasos = trazarElegir(conPesoEnCiclo(-1), "0");
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("Bellman-Ford");
  expect(q.visibles).toBe(0);
  expect(pasos.at(-1)!.visibles).toBe(4);
  expect(pasos.at(-1)!.elegido).toBe("bellman-ford");
});

test("the lesson's counts", () => {
  const c = cuentas(1000, 10000);
  expect(c.log).toBe(10);
  expect(c.filas.map((f) => f.cuenta)).toEqual([
    11000, 11000, 110000, 10000000,
  ]);
  expect(cuentas(1024, 1).log).toBe(10);
  expect(cuentas(1025, 1).log).toBe(11);
});

test("the count of the forgotten row is asked before it is shown", () => {
  const pasos = trazarCuentas(1000, 10000);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("11 000");
  expect(q.visibles).toBeLessThan(4);
  expect(pasos.at(-1)!.visibles).toBe(4);
});

test("a rate that pays more than the way round becomes a negative cycle", () => {
  expect(pesoDeTasa(1)).toBe(0);
  expect(pesoDeTasa(0.9)).toBeGreaterThan(0);
  expect(pesoDeTasa(1.3)).toBeLessThan(0);
  const gana = resolver(divisas(1.3), { origen: "USD", comprobar: true });
  expect(gana.ciclo).not.toBeNull();
  expect(0.9 * 0.9 * 1.3).toBeGreaterThan(1);
  const pierde = resolver(divisas(1.2), { origen: "USD", comprobar: true });
  expect(pierde.ciclo).toBeNull();
  expect(0.9 * 0.9 * 1.2).toBeLessThan(1);
});

test("the notes of the vertices stay inside the stage on a phone", () => {
  const caja = { ancho: 319, alto: 300, radio: 22 };
  const celdas = { a: [0, 0], b: [1, 1], c: [2, 0] } as const;
  const g = grafo("a->b 1, b->c 1, c->a 1");
  for (const p of [
    colocarSeguro(g, celdas, caja),
    colocarSeguro(g, undefined, caja),
    colocarSeguro(RESUELTO, undefined, caja),
  ])
    for (const { x, y } of Object.values(p)) {
      expect(x - 22).toBeGreaterThanOrEqual(0);
      expect(x + 22 * 0.8 + ANCHO_NOTA / 2).toBeLessThanOrEqual(caja.ancho);
      expect(y - 22 * 0.8 - 10).toBeGreaterThanOrEqual(0);
    }
  expect(RESGUARDO).toBeGreaterThan(0);
});

test("the line of a route stays inside the stage on a phone", () => {
  for (const pasos of [
    trazarConstante(9),
    trazarVueltas(-9),
    trazarVueltas(9),
  ]) {
    const rutas = pasos.flatMap((p) => p.rutas);
    const m = medirRecta(rutas, 319);
    expect(m.x(m.min)).toBeGreaterThanOrEqual(m.margen);
    expect(m.x(m.max)).toBeLessThanOrEqual(319 - m.margen);
    expect(m.margen).toBeGreaterThanOrEqual(28);
  }
});
