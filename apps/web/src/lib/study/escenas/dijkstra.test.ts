import { expect, test } from "bun:test";
import { leerAristas, listaDeAdyacencia, type Grafo } from "./alg-grafo";
import {
  MAPA,
  PRUEBA,
  TRAMPA,
  caminoDe,
  carriles,
  conArray,
  conHeap,
  distanciasReales,
  escalaRegla,
  extender,
  finalDe,
  historiaDePadre,
  libretaInicial,
  marcasRegla,
  medirCola,
  menorEntrada,
  par,
  pesoDeCamino,
  relajarArista,
  trampaCon,
  trazarCosto,
  trazarDijkstra,
  trazarGuion,
  trazarPrueba,
  trazarRutas,
  trazarVuelta,
} from "./dijkstra";

const grafo = (texto: string): Grafo => {
  const l = leerAristas(texto, { dirigido: true, pesos: "si" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

function azaroso(semilla: number): Grafo {
  let x = semilla;
  const r = (n: number) => {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    return (x >> 8) % n;
  };
  const tramos = new Set<string>();
  for (let k = 0; k < 14; k += 1) {
    const [a, b] = [r(8), r(8)];
    if (a !== b && ![...tramos].some((t) => t.startsWith(`${a}->${b} `)))
      tramos.add(`${a}->${b} ${r(10)}`);
  }
  return grafo(["0", ...tramos].join(", "));
}

test("the lesson's table: exits, stale entries, distances and parents", () => {
  const final = finalDe(MAPA, "0");
  expect(
    final.salidas.map((s) => `${par(s)}${s.vieja ? " vieja" : ""}`),
  ).toEqual([
    "(0, 0)",
    "(1, 2)",
    "(3, 1)",
    "(4, 1) vieja",
    "(4, 3)",
    "(6, 3) vieja",
    "(7, 4)",
  ]);
  expect(final.d).toEqual({ 0: 0, 1: 3, 2: 1, 3: 4, 4: 7, 5: null });
  expect(final.padre).toEqual({
    0: null,
    1: "2",
    2: "0",
    3: "1",
    4: "3",
    5: null,
  });
  expect(final.salidas[1]!.mejoras).toEqual(["d[1] = 3", "d[3] = 6"]);
});

test("the queue after each exit matches the lesson's last column", () => {
  const pasos = trazarDijkstra(MAPA, "0", { detalle: "salida" });
  const colas = pasos
    .filter((p) => p.fase === "atendido" || p.fase === "vieja")
    .map((p) => p.cola.map(par));
  expect(colas).toEqual([
    ["(1, 2)", "(4, 1)"],
    ["(3, 1)", "(4, 1)", "(6, 3)"],
    ["(4, 1)", "(4, 3)", "(6, 3)"],
    ["(4, 3)", "(6, 3)"],
    ["(6, 3)", "(7, 4)"],
    ["(7, 4)"],
    [],
  ]);
});

test("the queue never holds more than E + 1 entries in a run", () => {
  const final = finalDe(MAPA, "0");
  expect(final.entradas).toBeLessThanOrEqual(MAPA.aristas.length + 1);
  expect(final.relajadas).toBe(MAPA.aristas.length);
});

test("ties go to the smaller vertex", () => {
  const a = { n: 0, id: "3", d: 4 };
  const b = { n: 1, id: "1", d: 4 };
  expect([a, b].sort(menorEntrada)[0]).toBe(b);
});

test("a distance only changes when it improves strictly", () => {
  const g = grafo("0->1 2, 0->2 1, 2->1 1");
  const final = finalDe(g, "0");
  expect(final.padre["1"]).toBe("0");
  expect(final.entradas).toBe(3);
});

test("on non-negative graphs the invariant holds on every step", () => {
  for (let semilla = 1; semilla < 60; semilla += 1) {
    const g = azaroso(semilla);
    const reales = distanciasReales(g, "0").d;
    for (const opciones of [{}, { cola: "disminuir" as const }]) {
      const pasos = trazarDijkstra(g, "0", opciones);
      for (const p of pasos) {
        for (const f of p.fijados) expect(p.d[f.id]).toBe(reales[f.id]!);
        expect(p.fijadosMal).toEqual([]);
      }
      const final = pasos.at(-1)!;
      expect(final.d).toEqual(reales);
      const vigentes = final.salidas.filter((s) => !s.vieja).map((s) => s.d);
      expect(vigentes).toEqual([...vigentes].sort((a, b) => a - b));
      expect(final.malas).toEqual([]);
    }
  }
});

test("each reached vertex is fixed once, and with the same distances either way", () => {
  const perezoso = finalDe(MAPA, "0");
  const disminuir = trazarDijkstra(MAPA, "0", { cola: "disminuir" }).at(-1)!;
  expect(disminuir.d).toEqual(perezoso.d);
  expect(disminuir.salidas.filter((s) => s.vieja)).toEqual([]);
  expect(disminuir.salidas.length).toBe(5);
  expect(disminuir.entradas).toBe(5);
  expect(perezoso.salidas.length).toBe(7);
});

test("in the decrease-key queue a vertex has one entry at a time", () => {
  for (const p of trazarDijkstra(MAPA, "0", { cola: "disminuir" })) {
    const ids = p.cola.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  }
});

test("an unreachable vertex stays in nada and is never touched", () => {
  const final = finalDe(MAPA, "0");
  expect(final.d["5"]).toBeNull();
  expect(final.salidas.some((s) => s.id === "5")).toBe(false);
  expect(final.texto).toContain("5 sigue en nada");
});

test("a question step does not show its answer", () => {
  const pasos = trazarDijkstra(MAPA, "0", {
    preguntas: { salidas: [1], vieja: true, relajar: [2] },
  });
  const preguntas = pasos.filter((p) => p.pregunta);
  expect(preguntas.map((p) => p.fase)).toEqual(["elige", "mira", "saca"]);
  const [elige, mira] = preguntas;
  expect(elige!.pregunta!.respuesta).toBe("(1, 2)");
  expect(elige!.cola.map(par)).toContain("(1, 2)");
  expect(mira!.pregunta!.respuesta).toBe("3");
  expect(mira!.d["1"]).toBe(4);
  for (const p of preguntas)
    expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
});

test("with the mark, a negative edge gives a wrong answer and no warning", () => {
  const pasos = trazarDijkstra(TRAMPA, "0", { marca: true });
  const final = pasos.at(-1)!;
  expect(final.d["1"]).toBe(2);
  expect(distanciasReales(TRAMPA, "0").d["1"]).toBe(1);
  expect(final.malas).toEqual(["1"]);
  expect(pasos.some((p) => p.fase === "bloqueada")).toBe(true);
  expect(final.fijadosMal).toEqual(["1"]);
});

test("without the mark, it gets there by reopening what was fixed", () => {
  const pasos = trazarDijkstra(TRAMPA, "0");
  const final = pasos.at(-1)!;
  expect(final.d["1"]).toBe(1);
  expect(final.malas).toEqual([]);
  expect(pasos.some((p) => p.fase === "reabre")).toBe(true);
  const delUno = final.salidas.filter((s) => s.id === "1" && !s.vieja);
  expect(delUno.map((s) => s.d)).toEqual([2, 1]);
});

test("a weight only breaks it from the point where it beats the fixed value", () => {
  const dUno = (w: number) =>
    trazarDijkstra(trampaCon(w), "0", { marca: true }).at(-1)!.d["1"];
  expect(dUno(-3)).toBe(2);
  expect(distanciasReales(trampaCon(-3), "0").d["1"]).toBe(2);
  expect(dUno(-4)).toBe(2);
  expect(distanciasReales(trampaCon(-4), "0").d["1"]).toBe(1);
});

test("a cycle that subtracts is stopped, not run forever", () => {
  const g = grafo("0->1 1, 1->2 -3, 2->1 1");
  expect(distanciasReales(g, "0").ciclo).toBe(true);
  const pasos = trazarDijkstra(g, "0");
  expect(pasos.at(-1)!.texto).toContain("nunca terminaría");
  expect(pasos.at(-1)!.salidas.length).toBe(40);
});

test("the path follows the parents and weighs what d says", () => {
  const { d, padre } = finalDe(MAPA, "0");
  const camino = caminoDe(padre, "0", "4");
  expect(camino).toEqual(["0", "2", "1", "3", "4"]);
  expect(pesoDeCamino(MAPA, camino)).toBe(d["4"]!);
  expect(caminoDe(padre, "0", "5")).toEqual([]);
});

test("padre is rewritten on every improvement", () => {
  expect(historiaDePadre(MAPA, "0", "1")).toEqual(["0", "2"]);
  expect(historiaDePadre(MAPA, "0", "3")).toEqual(["2", "1"]);
});

test("the walk back adds up to the distance", () => {
  const pasos = trazarVuelta(MAPA, "0", "4");
  const fin = pasos.at(-1)!;
  expect(fin.fase).toBe("invierte");
  expect(fin.camino).toEqual(["0", "2", "1", "3", "4"]);
  expect(fin.suma).toBe(7);
  expect(pasos[0]!.pregunta!.respuesta).toBe("2");
  expect(trazarVuelta(MAPA, "0", "5").at(-1)!.fase).toBe("nada");
  expect(trazarVuelta(MAPA, "0", "0").at(-1)!.camino).toEqual(["0"]);
});

test("every other route to the nearest vertex obeys the chain", () => {
  const pasos = trazarPrueba(PRUEBA, "0", "2");
  const cruces = pasos.filter((p) => p.fase === "cruce");
  expect(pasos[0]!.fijados).toEqual(["0", "1"]);
  expect(cruces.length).toBe(3);
  for (const p of cruces) {
    const dv = p.d[p.v]!;
    const dy = p.d[p.y!]!;
    expect(dv).toBeLessThanOrEqual(dy);
    expect(dy).toBeLessThanOrEqual(p.hastaY!);
    expect(p.hastaY!).toBeLessThanOrEqual(p.total!);
    expect(p.fijados).toContain(p.x!);
    expect(p.fijados).not.toContain(p.y!);
  }
  expect(cruces.map((p) => p.y)).toEqual(["3", "4", "3"]);
  expect(cruces.map((p) => p.total)).toEqual([6, 5, 5]);
});

test("a route only grows along a street and never repeats", () => {
  expect(extender(MAPA, ["0"], "2")).toEqual(["0", "2"]);
  expect(extender(MAPA, ["0"], "3")).toBeNull();
  expect(extender(MAPA, ["0", "2"], "0")).toBeNull();
});

test("the routes of the map: more streets can cost less", () => {
  const [inicio, bfs, reto, barato] = trazarRutas(MAPA, "0", "4");
  expect(inicio!.total).toBe(3);
  expect(bfs!.resaltar).toEqual(["0", "1", "3", "4"]);
  expect(bfs!.bfs.minutos).toBe(8);
  expect(barato!.barato.minutos).toBe(7);
  expect(barato!.barato.tramos).toBe(4);
  expect(reto!.pregunta!.opciones).toEqual(["7", "8", "9"]);
});

test("relaxing never worsens and needs a known start", () => {
  const lib = libretaInicial(MAPA, "0");
  const sin = relajarArista(lib, { a: "3", b: "4", peso: 3 });
  expect(sin.efecto).toBe("sin-camino");
  expect(sin.libreta).toBe(lib);
  const uno = relajarArista(lib, { a: "0", b: "1", peso: 4 });
  expect(uno.libreta.d["1"]).toBe(4);
  const dos = relajarArista(uno.libreta, { a: "0", b: "1", peso: 9 });
  expect(dos.efecto).toBe("no-mejora");
  expect(dos.libreta.d["1"]).toBe(4);
  expect(dos.libreta.relajadas).toBe(2);
});

test("the script walks the operation without showing the answer first", () => {
  const pasos = trazarGuion(
    MAPA,
    "0",
    [
      ["0", "1"],
      ["0", "2"],
      ["2", "1"],
    ],
    [2],
  );
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("3");
  expect(q.libreta.d["1"]).toBe(4);
  expect(pasos.at(-1)!.libreta.d["1"]).toBe(3);
});

test("heap and array find the same distances", () => {
  const ady: [number, number][][] = [
    [
      [1, 4],
      [2, 1],
    ],
    [[3, 1]],
    [
      [1, 2],
      [3, 5],
    ],
    [[4, 3]],
    [],
    [],
  ];
  expect(conHeap(ady).d).toEqual([0, 3, 1, 4, 7, Infinity]);
  expect(conArray(ady).d).toEqual(conHeap(ady).d);
});

test("the heap wins on a map and loses on the dense worst case", () => {
  const mapa = medirCola(1000, "mapa");
  expect(mapa.heap).toBeLessThan(mapa.array / 10);
  const denso = medirCola(1000, "denso");
  expect(denso.E).toBe((1000 * 999) / 2);
  expect(denso.heap).toBeGreaterThan(denso.array);
});

test("on a map, doubling V multiplies the array's work by about four", () => {
  const pasos = trazarCosto("mapa");
  const razon = pasos[2]!.array / pasos[1]!.array;
  expect(Math.round(razon)).toBe(4);
  expect(pasos[1]!.pregunta!.respuesta).toBe("× 4");
});

test("pieces on a lane never touch, at a phone's width", () => {
  const escala = escalaRegla(0, 9, 319, 30);
  const final = trazarDijkstra(MAPA, "0");
  for (const p of final) {
    const piezas = p.cola.map((e) => ({
      clave: e.n,
      x: escala(e.d),
      ancho: 52,
    }));
    const lugar = carriles(piezas);
    for (const a of piezas) {
      expect(a.x - a.ancho / 2).toBeGreaterThanOrEqual(0);
      expect(a.x + a.ancho / 2).toBeLessThanOrEqual(319);
      for (const b of piezas)
        if (a !== b && lugar.get(a.clave) === lugar.get(b.clave))
          expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(52);
    }
  }
});

test("the ruler's numbers leave room to be read", () => {
  expect(marcasRegla(0, 9, 259)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const anchas = marcasRegla(0, 60, 259);
  expect((anchas[1]! - anchas[0]!) * (259 / 60)).toBeGreaterThanOrEqual(28);
  expect(marcasRegla(-4, 5, 259)).toContain(0);
});

test("the map's neighbours are read in order", () => {
  expect(listaDeAdyacencia(MAPA).get("0")).toEqual(["1", "2"]);
});
