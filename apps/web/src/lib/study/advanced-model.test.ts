import { describe, expect, test } from "bun:test";
import {
  makeLab,
  labTrace,
  labInvariant,
  partitions,
  graphMatrix,
  type LabState,
  type LabAction,
} from "./advanced-model";
const apply = (s: LabState, a: LabAction) => {
  const before = structuredClone(s);
  const trace = labTrace(s, a);
  expect(s).toEqual(before);
  expect(trace.at(-1)!.stable).toBe(true);
  expect(labInvariant(trace.at(-1)!)).toBe(true);
  return trace.at(-1)!;
};
describe("remaining data structures", () => {
  test("heap preserves identities, heapifies and repairs both priority directions", () => {
    let s = makeLab("heap");
    s = apply(s, { kind: "build" });
    expect(s.heap.map((n) => n.value).sort((a, b) => a - b)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 12,
    ]);
    const id = s.heap[4]?.id;
    s = apply(s, { kind: "update", a: 4, value: -9 });
    expect(s.heap[0]?.id).toBe(id);
    s = apply(s, { kind: "update", a: 0, value: 99 });
    expect(s.heap.find((n) => n.id === id)?.value).toBe(99);
    const out: number[] = [];
    while (s.heap.length) {
      out.push(s.heap[0]?.value ?? Number.NaN);
      s = apply(s, { kind: "remove" });
    }
    expect(out).toEqual([...out].sort((a, b) => a - b));
    s = apply(s, { kind: "remove" });
    expect(s.heap).toEqual([]);
  });
  test("trie distinguishes terminals, rejects malformed words and prunes only unused paths", () => {
    let s = makeLab("trie");
    s = apply(s, { kind: "find", word: "pa" });
    expect(s.result).toContain("no es una palabra");
    const pa = s.trie.find((n) => n.prefix === "pa")!.id;
    s = apply(s, { kind: "insert", word: "pa" });
    s = apply(s, { kind: "insert", word: "" });
    s = apply(s, { kind: "remove", word: "pa" });
    expect(s.trie.find((n) => n.prefix === "pa")!.id).toBe(pa);
    expect(s.words).toContain("pan");
    s = apply(s, { kind: "remove", word: "pan" });
    expect(s.trie.some((n) => n.prefix === "pan")).toBe(false);
    expect(s.trie.find((n) => n.prefix === "")!.terminal).toBe(true);
    const words = s.words.slice();
    s = apply(s, { kind: "insert", word: "aZ" });
    expect(s.words).toEqual(words);
  });
  test("DSU compression changes links and preserves equivalence classes", () => {
    let s = apply(makeLab("dsu"), { kind: "example" });
    const groups = partitions(s);
    expect(s.parents[7]).toBe(6);
    s = apply(s, { kind: "compress", a: 7 });
    expect(s.parents[7]).toBe(0);
    expect(s.parents[6]).toBe(0);
    expect(partitions(s)).toEqual(groups);
    s = apply(s, { kind: "union", a: 1, b: 7 });
    expect(s.sizes[0]).toBe(8);
  });
  test("graph symmetry, zero weights, conversion and deletion agree in all representations", () => {
    let s = makeLab("graph");
    s = apply(s, { kind: "remove", a: 3, b: 0 });
    expect(graphMatrix(s)[0]?.[3]).toBe(null);
    s = apply(s, { kind: "insert", a: 4, b: 0, value: 0 });
    expect(graphMatrix(s)[0]?.[4]).toBe(0);
    expect(graphMatrix(s)[4]?.[0]).toBe(0);
    s = apply(s, { kind: "direction" });
    s = apply(s, { kind: "remove", a: 0, b: 4 });
    expect(graphMatrix(s)[4]?.[0]).toBe(0);
    expect(graphMatrix(s)[0]?.[4]).toBe(null);
  });
  test("lazy tags survive full and partial updates and queries", () => {
    let s = makeLab("range");
    const m = s.values.slice();
    let seed = 91;
    for (let i = 0; i < 120; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const a = seed % 9,
        b = (seed >>> 16) % 9,
        l = Math.min(a, b),
        r = Math.max(a, b),
        value = (seed % 21) - 10;
      s = apply(s, { kind: "add", a: l, b: r, value });
      for (let j = l; j < r; j++) m[j] = (m[j] ?? 0) + value;
      expect(s.values).toEqual(m);
      if (i % 5 === 0)
        for (let x = 0; x <= 8; x++)
          for (let y = x; y <= 8; y++) {
            s = apply(s, { kind: "query", a: x, b: y });
            expect(s.result).toBe(
              `Suma [${x}, ${y}) = ${m.slice(x, y).reduce((a, b) => a + b, 0)}`,
            );
          }
    }
  });
  test("Fenwick prefix blocks and point increments match a plain array", () => {
    let s = makeLab("range");
    for (let p = 0; p < 8; p++) {
      s = apply(s, { kind: "point", a: p, value: -p });
      for (let r = 0; r <= 8; r++) {
        s = apply(s, { kind: "prefix", b: r });
        expect(s.result).toBe(
          `Prefijo [0, ${r}) = ${s.values.slice(0, r).reduce((a, b) => a + b, 0)}`,
        );
      }
    }
  });
});
