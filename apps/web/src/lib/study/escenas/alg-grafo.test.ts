import { expect, test } from "bun:test";
import {
  alternarArista,
  altoDeCapas,
  aristaEntre,
  aTexto,
  colocar,
  colocarCapas,
  colocarRejilla,
  leerAristas,
  listaDeAdyacencia,
  type Caja,
  type Grafo,
} from "./alg-grafo";

const grafo = (texto: string, opciones = {}): Grafo => {
  const l = leerAristas(texto, opciones);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};
const error = (texto: string, opciones = {}) => {
  const l = leerAristas(texto, opciones);
  return l.ok ? "" : l.error;
};

test("reads edges, sorted the natural way", () => {
  const g = grafo("10-2, 2-3, 3-1");
  expect(g.vertices).toEqual(["1", "2", "3", "10"]);
  expect(g.dirigido).toBe(false);
  expect(g.aristas).toEqual([
    { a: "2", b: "10" },
    { a: "2", b: "3" },
    { a: "1", b: "3" },
  ]);
  expect(grafo("b-a, c-a").vertices).toEqual(["a", "b", "c"]);
});

test("reads weights, also negative ones", () => {
  const g = grafo("a-b 4, b-c −3");
  expect(aristaEntre(g, "a", "b")?.peso).toBe(4);
  expect(aristaEntre(g, "c", "b")?.peso).toBe(-3);
});

test("a vertex can stand alone", () => {
  const g = grafo("0-1, 5");
  expect(g.vertices).toEqual(["0", "1", "5"]);
  expect(g.aristas.length).toBe(1);
});

test("newlines and semicolons separate too", () => {
  expect(grafo("a-b; b-c\nc-d").aristas.length).toBe(3);
});

test("a directed graph keeps the direction of each edge", () => {
  const g = grafo("a->b, b>c, c-a, b->a", { dirigido: true });
  expect(g.dirigido).toBe(true);
  expect(g.aristas.length).toBe(4);
  expect(aristaEntre(g, "b", "c")).toBeDefined();
  expect(aristaEntre(g, "c", "b")).toBeUndefined();
  expect(listaDeAdyacencia(g).get("b")).toEqual(["a", "c"]);
});

test("the adjacency list holds an undirected edge twice, in order", () => {
  const lista = listaDeAdyacencia(grafo("0-2, 0-1, 2-1, 3"));
  expect(lista.get("0")).toEqual(["1", "2"]);
  expect(lista.get("2")).toEqual(["0", "1"]);
  expect(lista.get("3")).toEqual([]);
});

test("each mistake gets a message that says what to do", () => {
  expect(error("")).toContain("Escribe");
  expect(error("a-")).toContain("«a-»");
  expect(error("a-b c-d")).toContain("coma");
  expect(error("a-a")).toContain("distintos");
  expect(error("a-b, b-a")).toContain("dos veces");
  expect(error("a-b 2.5")).toContain("entero");
  expect(error("a-b 4, b-c")).toContain("todas");
  expect(error("a->b")).toContain("dirección");
  expect(error("abcd-b")).toContain("3");
  expect(error("a-b 4", { pesos: "no" })).toContain("sin peso");
  expect(error("a-b", { pesos: "si" })).toContain("peso");
  expect(error("a-b -1", { pesoMin: 0 })).toContain("entre");
  expect(error("0-1, 2-3, 4-5", { maxVertices: 4 })).toContain("4 vértices");
  expect(error("0-1, 1-2, 2-0", { maxAristas: 2 })).toContain("2 aristas");
});

test("an edge read back gives the same graph", () => {
  const g = grafo("0-1 2, 1-2 5, 7");
  expect(aTexto(g)).toBe("0-1 2, 1-2 5, 7");
  expect(grafo(aTexto(g))).toEqual(g);
  expect(aTexto(grafo("a>b", { dirigido: true }))).toBe("a->b");
});

test("toggling an edge adds it, and toggling it again takes it away", () => {
  const g = grafo("0-1, 1-2");
  const con = alternarArista(g, "2", "0");
  expect(aristaEntre(con, "0", "2")).toBeDefined();
  expect(con.vertices).toEqual(g.vertices);
  const sin = alternarArista(con, "0", "2");
  expect(sin.aristas.length).toBe(2);
  expect(sin.vertices).toEqual(g.vertices);
});

const CAJAS: Caja[] = [
  { ancho: 311, alto: 320, radio: 22 },
  { ancho: 720, alto: 360, radio: 22 },
];

const dentro = (p: { x: number; y: number }, c: Caja) => {
  expect(p.x).toBeGreaterThanOrEqual(c.radio);
  expect(p.x).toBeLessThanOrEqual(c.ancho - c.radio);
  expect(p.y).toBeGreaterThanOrEqual(c.radio);
  expect(p.y).toBeLessThanOrEqual(c.alto - c.radio);
};

const sinChoques = (ps: { x: number; y: number }[], minimo: number) => {
  for (let i = 0; i < ps.length; i += 1)
    for (let j = i + 1; j < ps.length; j += 1)
      expect(
        Math.hypot(ps[i]!.x - ps[j]!.x, ps[i]!.y - ps[j]!.y),
      ).toBeGreaterThanOrEqual(minimo);
};

function azar(semilla: number): Grafo {
  let x = semilla;
  const r = (n: number) => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x % n;
  };
  const trozos = new Set<string>();
  for (let k = 0; k < 14; k += 1) {
    const a = r(10);
    const b = r(10);
    if (a !== b) trozos.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
  }
  return grafo([...trozos].join(", "), { maxAristas: 20 });
}

test("the layout keeps every vertex inside, apart and always the same", () => {
  for (const c of CAJAS)
    for (let s = 1; s <= 40; s += 1) {
      const g = azar(s);
      const p = colocar(g, c);
      const puntos = g.vertices.map((v) => p[v]!);
      for (const q of puntos) dentro(q, c);
      sinChoques(puntos, 2 * c.radio + 4);
      expect(colocar(g, c)).toEqual(p);
    }
});

test("an edge does not run over a vertex in the usual shapes", () => {
  const c = CAJAS[0]!;
  for (const texto of [
    "0-1, 1-2, 2-3, 3-4, 4-5, 5-6",
    "0-1, 1-2, 2-3, 3-4, 4-5, 5-0",
    "0-1, 0-2, 0-3, 0-4, 0-5, 0-6, 0-7",
  ]) {
    const g = grafo(texto);
    const p = colocar(g, c);
    for (const { a, b } of g.aristas)
      for (const v of g.vertices) {
        if (v === a || v === b) continue;
        const [u, w, q] = [p[a]!, p[b]!, p[v]!];
        const dx = w.x - u.x;
        const dy = w.y - u.y;
        const t = Math.max(
          0,
          Math.min(
            1,
            ((q.x - u.x) * dx + (q.y - u.y) * dy) / (dx * dx + dy * dy),
          ),
        );
        const d = Math.hypot(q.x - u.x - t * dx, q.y - u.y - t * dy);
        expect(d, `${texto}: ${a}-${b} y ${v}`).toBeGreaterThan(c.radio);
      }
  }
});

test("a layout by grid fills the box and does not stretch without end", () => {
  const c = { ancho: 1000, alto: 320, radio: 22 };
  const p = colocarRejilla({ a: [0, 0], b: [1, 1] }, c);
  dentro(p.a!, c);
  dentro(p.b!, c);
  expect(p.b!.x - p.a!.x).toBeLessThanOrEqual(180);
  const angosta = colocarRejilla({ a: [0, 0], b: [3, 3] }, CAJAS[0]!);
  dentro(angosta.a!, CAJAS[0]!);
  dentro(angosta.b!, CAJAS[0]!);
});

test("layers go side by side when there is room and stacked on a phone", () => {
  const capas = [["0"], ["1", "2"], ["3"]];
  const ancha = colocarCapas(capas, { ancho: 720, alto: 300, radio: 22 });
  expect(ancha.posiciones["0"]!.x).toBeLessThan(ancha.posiciones["3"]!.x);
  expect(ancha.posiciones["1"]!.x).toBe(ancha.posiciones["2"]!.x);
  const angosta = colocarCapas(capas, {
    ancho: 311,
    alto: altoDeCapas(capas, 311, 22),
    radio: 22,
  });
  expect(angosta.posiciones["0"]!.y).toBeLessThan(angosta.posiciones["3"]!.y);
  expect(angosta.posiciones["1"]!.y).toBe(angosta.posiciones["2"]!.y);
  expect(angosta.bandas.length).toBe(3);
});

test("a wide layer breaks in two lines and nothing touches on a phone", () => {
  const hojas = Array.from({ length: 9 }, (_, k) => String(k + 1));
  const capas = [["0"], hojas];
  const c = { ancho: 311, alto: altoDeCapas(capas, 311, 22), radio: 22 };
  const { posiciones } = colocarCapas(capas, c);
  const puntos = Object.values(posiciones);
  for (const q of puntos) dentro(q, c);
  sinChoques(puntos, 2 * c.radio + 2);
});
