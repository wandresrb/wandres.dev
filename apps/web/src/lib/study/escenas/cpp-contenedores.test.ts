import { expect, test } from "bun:test";
import {
  CLAVES_MAPA,
  DequeSim,
  HashSim,
  MEDIDAS,
  VectorSim,
  arbolDe,
  capacidades,
  enOrden,
  pasosBuscar,
  pasosDisposicion,
  pasosRecorrer,
  reservasLista,
  reservasMapa,
  type CapituloDisposicion,
} from "./cpp-contenedores";

test("every heap request is the one the program logged", () => {
  const v = new VectorSim();
  for (let i = 0; i < 5; i++) v.push(i);
  expect(v.reservas).toEqual([4, 8, 16, 32]);
  expect(reservasLista(5)).toEqual([24, 24, 24, 24, 24]);
  expect(reservasMapa(5)).toEqual([40, 40, 40, 40, 40]);
  const h = new HashSim();
  for (let i = 0; i < 5; i++) h.insertar(i);
  expect(h.reservas).toEqual([24, 16, 24, 24, 40, 24, 24]);
  expect(h.cubetas).toBe(5);
});

test("a hundred push_back pass through the capacities libc++ goes through", () => {
  expect(capacidades(100)).toEqual([1, 2, 4, 8, 16, 32, 64, 128]);
  const r = new VectorSim();
  r.reserve(100);
  for (let i = 0; i < 100; i++) r.push(i);
  expect(r.reservas).toEqual([400]);
  expect(r.mudanzas).toBe(0);
});

test("the tree is a search tree: walking it gives the keys in order", () => {
  expect(enOrden(arbolDe(CLAVES_MAPA))).toEqual([1, 2, 3, 4, 5]);
});

test("every chapter asks and points at code that exists", () => {
  const capitulos: CapituloDisposicion[] = [
    "vector",
    "crecer",
    "lista",
    "mapa",
    "hash",
    "invalida",
  ];
  for (const c of capitulos) {
    const { pasos, codigo } = pasosDisposicion(c);
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        c,
      ).toContain(p.respuesta);
    for (const p of pasos) {
      for (const l of p.lineas) expect(codigo[l], `${c} ${l}`).toBeDefined();
      for (const n of p.foto.nodos) {
        expect(n.x, `${c} ${n.id}`).toBeGreaterThanOrEqual(0);
        expect(n.x + n.w, `${c} ${n.id}`).toBeLessThanOrEqual(p.foto.ancho);
        expect(n.y + n.h, `${c} ${n.id}`).toBeLessThanOrEqual(p.foto.alto);
      }
      for (const a of p.foto.aristas) {
        const ids = p.foto.nodos.map((n) => n.id);
        expect(ids, `${c} ${a.desde}`).toContain(a.desde);
        expect(ids, `${c} ${a.hacia}`).toContain(a.hacia);
      }
    }
  }
});

test("the chart's questions are answered by the measures", () => {
  for (const pasos of [pasosRecorrer(), pasosBuscar()]) {
    const p = pasos.find((x) => x.predice)!.predice!;
    expect(p.opciones.map((o) => o.id)).toContain(p.respuesta);
  }
  for (const m of Object.values(MEDIDAS))
    for (const s of m.series) expect(s.valores.length).toBe(4);
});

test("a deque grows at both ends without moving what it holds", () => {
  const d = new DequeSim();
  for (const x of [1, 2, 3, 4, 5]) d.atras(x);
  const primero = d.bloques[0];
  d.delante(0);
  expect(d.bloques).toHaveLength(3);
  expect(d.bloques[1]).toBe(primero!);
  expect(d.bloques[1]).toEqual([1, 2, 3, 4]);
  expect(
    pasosDisposicion("deque").pasos.at(-1)!.foto.nodos.length,
  ).toBeGreaterThan(9);
});
