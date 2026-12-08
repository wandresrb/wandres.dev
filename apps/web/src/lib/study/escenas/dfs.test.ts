import { expect, test } from "bun:test";
import { leerAristas, listaDeAdyacencia, type Grafo } from "./alg-grafo";
import { EJEMPLO as EJEMPLO_BFS, finalDe } from "./bfs";
import {
  CON_CICLO,
  EJEMPLO,
  PIEZAS,
  PILA_EJEMPLO,
  hayCiclo,
  medirConPila,
  medirCosto,
  medirRecursion,
  medirReinicio,
  trazarArranque,
  trazarCadena,
  trazarCamino,
  trazarCiclos,
  trazarContraste,
  trazarCosto,
  trazarDfs,
  trazarEstados,
  trazarHilo,
  trazarMemoria,
  trazarOrden,
  trazarPiezas,
  trazarPila,
  trazarReinicio,
} from "./dfs";

const grafo = (texto: string, dirigido = false): Grafo => {
  const l = leerAristas(texto, { dirigido, pesos: "no" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};
const final = (g: Grafo) => trazarDfs(g).at(-1)!;

function azar(semilla: number) {
  let x = semilla;
  return (n: number) => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x % n;
  };
}

function alAzar(semilla: number, dirigido: boolean): Grafo {
  const r = azar(semilla);
  const V = 3 + r(6);
  const tramos = new Set<string>();
  for (let k = 0; k < 2 * V; k += 1) {
    const [a, b] = [r(V), r(V)];
    if (a === b) continue;
    tramos.add(dirigido || a < b ? `${a}->${b}` : `${b}->${a}`);
  }
  const texto = [...tramos, ...Array.from({ length: V }, (_, k) => `${k}`)]
    .join(", ")
    .replaceAll("->", dirigido ? "->" : "-");
  const l = leerAristas(texto, { dirigido, maxAristas: 99 });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

const alcanza = (g: Grafo, s: string) => {
  const lista = listaDeAdyacencia(g);
  const visto = new Set([s]);
  const pendientes = [s];
  while (pendientes.length)
    for (const v of lista.get(pendientes.pop()!)!)
      if (!visto.has(v)) {
        visto.add(v);
        pendientes.push(v);
      }
  return visto;
};

test("the lesson's example gives the lesson's two orders", () => {
  const f = final(EJEMPLO);
  expect(f.entrada).toEqual(["0", "1", "3", "4", "2", "5"]);
  expect(f.salida).toEqual(["4", "3", "1", "2", "0", "5"]);
  expect(f.arranques).toEqual(["0", "5"]);
});

test("each vertex goes through its three states, in order", () => {
  const pasos = trazarDfs(EJEMPLO);
  for (const v of EJEMPLO.vertices) {
    const estados = pasos.map((p) => p.estado[v]!);
    const cambios = estados.filter((e, k) => e !== estados[k - 1]);
    expect(cambios).toEqual(["sin-visitar", "abierto", "cerrado"]);
  }
});

test("the thread holds exactly the open vertices, oldest first", () => {
  for (const p of trazarDfs(EJEMPLO)) {
    const abiertos = EJEMPLO.vertices.filter((v) => p.estado[v] === "abierto");
    expect([...p.hilo].sort()).toEqual(abiertos);
  }
  const profundo = trazarDfs(EJEMPLO).find((p) => p.hilo.length === 4)!;
  expect(profundo.hilo).toEqual(["0", "1", "3", "4"]);
});

test("the bars nest: a call lies inside the call that made it", () => {
  for (let semilla = 1; semilla < 40; semilla += 1) {
    const g = alAzar(semilla, true);
    const { barras, reloj } = final(g);
    expect(reloj).toBe(2 * g.vertices.length);
    for (const x of barras)
      for (const y of barras) {
        if (x === y) continue;
        const separadas = x.sale! < y.entra || y.sale! < x.entra;
        const dentro = x.entra > y.entra && x.sale! < y.sale!;
        const fuera = y.entra > x.entra && y.sale! < x.sale!;
        expect(separadas || dentro || fuera).toBe(true);
        if (dentro) expect(x.fila).toBeGreaterThan(y.fila);
      }
  }
});

test("without cycles, a vertex leaves after all it can reach", () => {
  for (let semilla = 1; semilla < 60; semilla += 1) {
    const g = alAzar(semilla, true);
    if (hayCiclo(g)) continue;
    const { salida } = final(g);
    for (const u of g.vertices)
      for (const v of alcanza(g, u))
        if (v !== u) expect(salida.indexOf(v)).toBeLessThan(salida.indexOf(u));
  }
});

test("reaching a closed vertex is no cycle, reaching an open one is", () => {
  expect(final(EJEMPLO).ciclos).toEqual([]);
  const miradas = final(EJEMPLO).vistas.filter((x) => x.llega === "cerrado");
  expect(miradas.map((x) => `${x.a}>${x.b}`)).toEqual(["2>3", "5>4"]);

  const f = final(CON_CICLO);
  expect(f.ciclos).toEqual([["1", "3", "4", "1"]]);
  const paso = trazarDfs(CON_CICLO).find((p) => p.llega === "abierto")!;
  expect(paso.hilo).toEqual(["0", "1", "3", "4"]);
});

test("three states agree with brute force on every graph", () => {
  for (let semilla = 1; semilla < 120; semilla += 1) {
    const g = alAzar(semilla, true);
    const real = g.aristas.some(({ a, b }) => alcanza(g, b).has(a));
    expect(hayCiclo(g)).toBe(real);
    expect(final(g).ciclos.length > 0).toBe(real);
  }
});

test("a boolean cries cycle on two paths to one vertex", () => {
  const f = trazarDfs(EJEMPLO, { marca: "booleano" }).at(-1)!;
  expect(f.alarmas).toBe(2);
  expect(f.ciclos).toEqual([]);
  expect(f.entrada).toEqual(final(EJEMPLO).entrada);
});

test("one call only leaves out what it cannot reach", () => {
  const solo = trazarArranque(EJEMPLO, "uno", "0").at(-1)!;
  expect(solo.entrada).toEqual(["0", "1", "3", "4", "2"]);
  expect(solo.arranques).toEqual(["0"]);
  expect(
    EJEMPLO.vertices.filter((v) => solo.estado[v] === "sin-visitar"),
  ).toEqual(["5"]);
  const bucle = trazarArranque(EJEMPLO, "bucle", "0").at(-1)!;
  expect(bucle.entrada.length).toBe(6);
  expect(trazarArranque(EJEMPLO, "uno", "4").at(-1)!.entrada).toEqual(["4"]);
});

test("reads add up to V + E, or V + 2E without direction", () => {
  const d = trazarCosto(EJEMPLO).at(-1)!;
  expect(d.lecturas).toBe(6 + 6);
  const n = { ...EJEMPLO, dirigido: false };
  expect(trazarCosto(n).at(-1)!.lecturas).toBe(6 + 2 * 6);
  expect(medirCosto(1000, 5000, 7)).toBe(6000);
  const pasos = trazarCosto(EJEMPLO);
  for (const p of pasos)
    expect(p.lecturas).toBe(
      p.entrada.length + Object.values(p.leidos).reduce((a, b) => a + b, 0),
    );
});

test("the thread on BFS's graph goes deep and leaves the other piece", () => {
  const f = trazarHilo(EJEMPLO_BFS, "0").at(-1)!;
  expect(f.entrada).toEqual(["0", "1", "3", "2", "4", "5"]);
  expect(f.estado["6"]).toBe("sin-visitar");
  expect(f.maxHilo).toBe(6);
});

test("a question never holds the step that shows its answer", () => {
  for (const pasos of [
    trazarHilo(EJEMPLO_BFS, "0"),
    trazarEstados(EJEMPLO),
    trazarOrden(EJEMPLO),
    trazarArranque(EJEMPLO, "bucle", "0"),
    trazarCiclos(CON_CICLO, "tres-estados"),
  ]) {
    const con = pasos.filter((p) => p.pregunta);
    expect(con.length).toBeGreaterThan(0);
    for (const p of con) {
      expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
      expect(p.pregunta!.opciones.length).toBeGreaterThan(1);
    }
  }
  const salida = trazarOrden(EJEMPLO).find((p) => p.fase === "inicio")!;
  expect(salida.pregunta!.respuesta).toBe("4");
  expect(salida.salida).toEqual([]);
});

test("what comes next is what the question said", () => {
  const pasos = trazarHilo(EJEMPLO_BFS, "0");
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.pregunta!.respuesta).toBe(`Sale de ${pasos[k + 1]!.u}`);
  expect(pasos[k + 1]!.fase).toBe("sale");
});

test("the cycle question answers each edge the way the run does", () => {
  const pasos = trazarCiclos(CON_CICLO, "tres-estados");
  const con = pasos.flatMap((p, k) => (p.pregunta ? [k] : []));
  expect(con.length).toBe(2);
  for (const k of con) {
    const sig = pasos[k + 1]!;
    expect(pasos[k]!.pregunta!.respuesta).toBe(
      sig.llega === "abierto" ? "Sí" : "No",
    );
  }
});

test("DFS finds a path, BFS the shortest", () => {
  const triangulo = grafo("0-1, 1-2, 0-2");
  const pasos = trazarCamino(triangulo, "0", "2");
  const f = pasos.at(-1)!;
  expect(f.dfs).toEqual(["0", "1", "2"]);
  expect(f.bfs).toEqual(["0", "2"]);
  expect(pasos[0]!.pregunta!.respuesta).toBe("2");
  expect(trazarCamino(grafo("0-1, 2-3"), "0", "3").at(-1)!.dfs).toBeNull();
});

test("a path takes one call per vertex, a star takes one wide queue", () => {
  const cadena = trazarContraste(grafo("0-1, 1-2, 2-3, 3-4, 4-5"), "0").at(-1)!;
  expect([cadena.cola, cadena.llamadas]).toEqual([1, 6]);
  const estrella = trazarContraste(grafo("0-1, 0-2, 0-3, 0-4, 0-5"), "0").at(
    -1,
  )!;
  expect([estrella.cola, estrella.llamadas]).toEqual([5, 2]);
  const g = grafo("0-1, 0-2, 1-3");
  expect(trazarContraste(g, "0").at(-1)!.cola).toBe(finalDe(g, "0").maxCola);
});

test("the stack walks the lesson's table", () => {
  const pasos = trazarPila(PILA_EJEMPLO, "0", "al-sacar");
  const filas = pasos
    .filter((p) => p.fase === "mete" || p.fase === "descarta")
    .map((p) => `${p.u}:${p.pila.map((e) => e.id).join("")}`);
  expect(filas).toEqual(["0:21", "1:23", "3:242", "2:24", "4:2", "2:"]);
  expect(pasos.at(-1)!.orden).toEqual(["0", "1", "3", "2", "4"]);
  expect(pasos.at(-1)!.coincide).toBe(true);
});

test("marking on the way in gives an order no recursion gives", () => {
  const f = trazarPila(PILA_EJEMPLO, "0", "al-meter").at(-1)!;
  expect(f.orden).toEqual(["0", "1", "3", "4", "2"]);
  expect(f.coincide).toBe(false);
});

test("the question about the stack is asked before it happens", () => {
  const pasos = trazarPila(PILA_EJEMPLO, "0", "al-sacar");
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.u).toBe("3");
  expect(pasos[k]!.pila.map((e) => e.id)).toEqual(["2"]);
  expect(pasos[k]!.pregunta!.respuesta).toBe("[2, 4, 2]");
  expect(pasos[k + 1]!.pila.map((e) => e.id)).toEqual(["2", "4", "2"]);
});

test("the stack matches the recursion on any graph, and the exercise", () => {
  for (let semilla = 1; semilla < 60; semilla += 1) {
    const g = alAzar(semilla, false);
    const s = g.vertices[0]!;
    const f = trazarPila(g, s, "al-sacar").at(-1)!;
    expect(f.orden).toEqual(trazarDfs(g, { desde: s }).at(-1)!.entrada);
    expect(f.coincide).toBe(true);
  }
  const ejercicio = grafo("0-1, 0-3, 1-2, 2-3, 2-4");
  const pasos = trazarPila(ejercicio, "0", "al-sacar");
  const tras2 = pasos.find((p) => p.fase === "mete" && p.u === "2")!;
  expect(tras2.pila.map((e) => e.id)).toEqual(["3", "4", "3"]);
  expect(pasos.at(-1)!.orden).toEqual(["0", "1", "2", "3", "4"]);
});

test("the stack can hold more than V entries, never more than the edges", () => {
  const todos = grafo("0-1, 0-2, 0-3, 0-4, 1-2, 1-3, 1-4, 2-3, 2-4, 3-4");
  const f = trazarMemoria(todos, "0").at(-1)!;
  expect(f.maxPila).toBeGreaterThan(todos.vertices.length);
  expect(f.maxPila).toBeLessThanOrEqual(todos.aristas.length);
  for (let semilla = 1; semilla < 60; semilla += 1) {
    const g = alAzar(semilla, false);
    const m = trazarPila(g, g.vertices[0]!, "al-sacar").at(-1)!.maxPila;
    expect(m).toBeLessThanOrEqual(Math.max(1, g.aristas.length));
  }
});

test("recursion runs out of stack on a long chain, a stack of its own does not", () => {
  const corta = medirRecursion(1000);
  expect(corta).toEqual({ llamadas: 1000, desborda: false });
  const larga = medirRecursion(1_000_000);
  expect(larga.llamadas).toBeLessThanOrEqual(1_000_000);
  expect(larga.desborda).toBe(larga.llamadas < 1_000_000);
  expect(medirConPila(1_000_000)).toEqual({
    visitados: 1_000_000,
    maxPila: 1,
  });
});

test("the chain's steps show what was measured", () => {
  const medir = (n: number) => ({
    llamadas: Math.min(n, 12000),
    desborda: n > 12000,
  });
  const pasos = trazarCadena(medir);
  expect(pasos.map((p) => p.n)).toEqual([1000, 10000, 100000, 1000000]);
  expect(pasos[0]!.pregunta).toBeDefined();
  expect(pasos.at(-1)!.llamadas).toBe(12000);
  expect(pasos.at(-1)!.desborda).toBe(true);
  expect(pasos.at(-1)!.texto).toContain("12 000");
  expect(pasos.at(-1)!.visitados).toBe(1000000);
});

test("the lesson's pieces, from where the lesson starts them", () => {
  const f = trazarPiezas(PIEZAS, "vertices").at(-1)!;
  expect(f.c).toBe(4);
  expect(f.arranques).toEqual(["0", "3", "5", "6"]);
  expect(f.grupos).toEqual([
    ["0", "1", "2"],
    ["3", "4"],
    ["5"],
    ["6", "7", "8"],
  ]);
});

test("starting from the edges forgets the loose vertex", () => {
  const f = trazarPiezas(PIEZAS, "aristas").at(-1)!;
  expect(f.c).toBe(3);
  expect(f.sueltos).toEqual(["5"]);
});

test("a piece is exactly what a run reaches", () => {
  for (let semilla = 1; semilla < 60; semilla += 1) {
    const g = alAzar(semilla, false);
    const f = trazarPiezas(g, "vertices").at(-1)!;
    for (const grupo of f.grupos)
      expect([...alcanza(g, grupo[0]!)].sort()).toEqual([...grupo].sort());
    expect(f.grupos.flat().length).toBe(g.vertices.length);
  }
});

test("the pieces' question is the next start", () => {
  const pasos = trazarPiezas(PIEZAS, "vertices");
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.pregunta!.respuesta).toBe("3");
  expect(pasos[k + 1]!.u).toBe("3");
});

test("measured reads match the lesson: 840 000 against 3600", () => {
  const m = medirReinicio([
    [100, 250],
    [200, 500],
    [300, 750],
  ]);
  expect(m.bien).toBe(3600);
  expect(m.mal).toBe(840000);
  expect(m.piezas.map((p) => p.porRecorrido)).toEqual([600, 1200, 1800]);
  expect(m.piezas.map((p) => p.recorridos)).toEqual([100, 200, 300]);
});

test("the reset walk adds a piece at a time, and asks first", () => {
  const pasos = trazarReinicio([100, 200, 300]);
  expect(pasos[0]!.acumulado).toBe(3600);
  expect(pasos.at(-1)!.acumulado).toBe(840000);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("600");
  expect(pasos.at(-1)!.texto).toContain("840 000");
});
