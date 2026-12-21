export type Family = "heap" | "trie" | "dsu" | "graph" | "range";
export type Item = { id: number; value: number };
export type TrieNode = { id: number; prefix: string; terminal: boolean };
export type Edge = { from: number; to: number; weight: number };
export type RangeNode = {
  id: number;
  l: number;
  r: number;
  sum: number;
  lazy: number;
};
export type LabState = {
  family: Family;
  label: string;
  stable: boolean;
  active: number[];
  heap: Item[];
  nextId: number;
  words: string[];
  trie: TrieNode[];
  parents: number[];
  sizes: number[];
  edges: Edge[];
  directed: boolean;
  values: number[];
  bit: number[];
  segments: RangeNode[];
  result: string;
  visits: number;
};
export type LabAction = {
  kind: string;
  a?: number;
  b?: number;
  value?: number;
  word?: string;
};
const copy = (s: LabState): LabState => structuredClone(s);
export function makeLab(family: Family): LabState {
  const s: LabState = {
    family,
    label: "Estado inicial",
    stable: true,
    active: [],
    heap: [],
    nextId: 0,
    words: [],
    trie: [{ id: 0, prefix: "", terminal: false }],
    parents: Array.from({ length: 8 }, (_, i) => i),
    sizes: Array(8).fill(1),
    edges: [],
    directed: false,
    values: [3, 1, 4, 1, 5, 9, 2, 6],
    bit: [],
    segments: [],
    result: "",
    visits: 0,
  };
  if (family === "heap")
    for (const value of [3, 7, 5, 12, 9, 8, 6])
      s.heap.push({ id: s.nextId++, value });
  if (family === "trie")
    for (const word of ["pan", "paz", "pato"]) syncTrie(s, word, true);
  if (family === "graph")
    s.edges = [
      { from: 0, to: 1, weight: 4 },
      { from: 1, to: 2, weight: 0 },
      { from: 2, to: 3, weight: -2 },
      { from: 0, to: 3, weight: 7 },
    ];
  rebuildRange(s);
  return s;
}
export const heapValid = (s: LabState) =>
  s.heap.every(
    (n, i) =>
      i === 0 ||
      (s.heap[Math.floor((i - 1) / 2)]?.value ?? -Infinity) <= n.value,
  );
export function rootOf(s: LabState, x: number): number {
  const seen = new Set<number>();
  while (s.parents[x] !== x) {
    const parent = s.parents[x];
    if (seen.has(x) || parent === undefined) throw Error("Bosque inválido");
    seen.add(x);
    x = parent;
  }
  return x;
}
export function partitions(s: LabState): number[][] {
  const groups = new Map<number, number[]>();
  s.parents.forEach((_, i) => {
    const r = rootOf(s, i);
    groups.set(r, [...(groups.get(r) || []), i]);
  });
  return [...groups.values()];
}
export function graphMatrix(s: LabState): (number | null)[][] {
  const m = Array.from({ length: 5 }, () => Array<number | null>(5).fill(null));
  for (const e of s.edges) {
    const from = m[e.from];
    const to = m[e.to];
    if (from) from[e.to] = e.weight;
    if (!s.directed && to) to[e.from] = e.weight;
  }
  return m;
}
export function syncTrie(s: LabState, word: string, insert: boolean) {
  if (insert && !s.words.includes(word)) s.words.push(word);
  if (!insert) s.words = s.words.filter((w) => w !== word);
  const prefixes = new Set([""]);
  for (const w of s.words)
    for (let i = 1; i <= w.length; i++) prefixes.add(w.slice(0, i));
  const old = new Map(s.trie.map((n) => [n.prefix, n.id]));
  s.trie = [...prefixes].sort().map((prefix) => ({
    id: old.get(prefix) ?? ++s.nextId,
    prefix,
    terminal: s.words.includes(prefix),
  }));
}
export function rebuildRange(s: LabState) {
  s.bit = Array(s.values.length + 1).fill(0);
  s.values.forEach((v, i) => {
    for (let j = i + 1; j < s.bit.length; j += j & -j)
      s.bit[j] = (s.bit[j] ?? 0) + v;
  });
  s.segments = [];
  function build(id: number, l: number, r: number): number {
    const node = { id, l, r, sum: 0, lazy: 0 };
    s.segments.push(node);
    node.sum =
      r - l === 1
        ? (s.values[l] ?? 0)
        : build(id * 2, l, (l + r) >> 1) + build(id * 2 + 1, (l + r) >> 1, r);
    return node.sum;
  }
  build(1, 0, s.values.length);
}
export function labInvariant(s: LabState): boolean {
  if (s.family === "heap")
    return (
      heapValid(s) && new Set(s.heap.map((n) => n.id)).size === s.heap.length
    );
  if (s.family === "trie")
    return (
      s.trie.every(
        (n) =>
          n.terminal === s.words.includes(n.prefix) &&
          (n.prefix === "" ||
            s.trie.some((p) => p.prefix === n.prefix.slice(0, -1))),
      ) &&
      s.words.every((w) => s.trie.some((n) => n.prefix === w && n.terminal))
    );
  if (s.family === "dsu") {
    try {
      return partitions(s).every(
        (g) => s.sizes[rootOf(s, g[0] ?? 0)] === g.length,
      );
    } catch {
      return false;
    }
  }
  if (s.family === "graph")
    return (
      s.edges.every(
        (e) =>
          e.from !== e.to && e.from >= 0 && e.to < 5 && e.to >= 0 && e.from < 5,
      ) &&
      new Set(s.edges.map((e) => `${e.from}:${e.to}`)).size === s.edges.length
    );
  return (
    s.bit.slice(1).every((v, j) => {
      const i = j + 1;
      return v === s.values.slice(i - (i & -i), i).reduce((a, b) => a + b, 0);
    }) &&
    s.segments.every(
      (n) =>
        n.sum ===
        s.values.slice(n.l, n.r).reduce((a, b) => a + b, 0) -
          ancestorLazy(s, n) * (n.r - n.l),
    )
  );
}
function ancestorLazy(s: LabState, n: RangeNode) {
  let sum = 0,
    id = n.id >> 1;
  while (id) {
    sum += s.segments.find((x) => x.id === id)!.lazy;
    id >>= 1;
  }
  return sum;
}
export function labTrace(input: LabState, op: LabAction): LabState[] {
  const s = copy(input),
    steps: LabState[] = [];
  s.active = [];
  s.visits = 0;
  s.result = "";
  const emit = (label: string, active: number[] = [], stable = false) => {
    s.label = label;
    s.active = active;
    s.stable = stable;
    steps.push(copy(s));
  };
  const a = op.a ?? 0,
    b = op.b ?? 0,
    value = op.value ?? 0;
  emit("Inicio de la operación", [], true);
  if (s.family === "heap") {
    const swap = (i: number, j: number) => {
      const x = s.heap[i];
      const y = s.heap[j];
      if (!x || !y) return;
      s.heap[i] = y;
      s.heap[j] = x;
      emit(
        `Intercambiar posiciones ${i} y ${j}; las identidades viajan con sus prioridades.`,
        [i, j],
      );
    };
    const up = (start: number) => {
      let i = start;
      while (i > 0) {
        const p = (i - 1) >> 1;
        s.visits++;
        emit(`Comparar ${i} con su padre ${p}`, [i, p]);
        const parent = s.heap[p];
        const child = s.heap[i];
        if (!parent || !child || parent.value <= child.value) break;
        swap(i, p);
        i = p;
      }
    };
    const down = (start: number) => {
      let i = start;
      while (2 * i + 1 < s.heap.length) {
        let j = 2 * i + 1;
        const left = s.heap[j];
        const right = s.heap[j + 1];
        if (left && right && right.value < left.value) j++;
        s.visits++;
        emit(`Elegir el menor hijo: posición ${j}`, [i, j]);
        const current = s.heap[i];
        const smallest = s.heap[j];
        if (!current || !smallest || current.value <= smallest.value) break;
        swap(i, j);
        i = j;
      }
    };
    if (op.kind === "insert" && s.heap.length < 15) {
      s.heap.push({ id: s.nextId++, value });
      emit("Agregar al final conserva la forma completa", [s.heap.length - 1]);
      up(s.heap.length - 1);
    }
    const min = s.heap[0];
    if (op.kind === "remove" && min) {
      const last = s.heap.pop()!;
      if (s.heap.length) {
        s.heap[0] = last;
        emit("El último elemento ocupa la raíz", [0]);
        down(0);
      }
      s.result = `Mínimo extraído: ${min.value} (N${min.id})`;
    }
    if (op.kind === "update" && s.heap[a]) {
      const prev = s.heap[a].value;
      s.heap[a].value = value;
      emit(`N${s.heap[a].id} cambia prioridad de ${prev} a ${value}`, [a]);
      if (value < prev) up(a);
      else down(a);
    }
    if (op.kind === "build") {
      s.heap = [12, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((value) => ({
        id: s.nextId++,
        value,
      }));
      emit("Array sin ordenar: las hojas ya son heaps");
      for (let i = (s.heap.length >> 1) - 1; i >= 0; i--) down(i);
    }
  } else if (s.family === "trie") {
    const word = op.word ?? "";
    if (!/^[a-z]{0,8}$/.test(word)) {
      emit("Usa hasta ocho letras a–z", [], true);
      return steps;
    }
    for (let i = 0; i <= word.length; i++) {
      const n = s.trie.find((n) => n.prefix === word.slice(0, i));
      s.visits++;
      emit(
        n
          ? `Seguir prefijo «${n.prefix || "ε"}»`
          : `No existe el prefijo «${word.slice(0, i)}»`,
        n ? [n.id] : [],
      );
      if (!n) break;
    }
    if (op.kind === "insert") {
      if (s.words.length < 8 || s.words.includes(word)) {
        syncTrie(s, word, true);
        emit(
          "Crear los sufijos ausentes y marcar el terminal",
          s.trie.filter((n) => n.prefix === word).map((n) => n.id),
        );
      } else s.result = "Límite visual: ocho palabras";
    }
    if (op.kind === "remove") {
      syncTrie(s, word, false);
      emit("Quitar el terminal y podar sólo prefijos que ya no se utilizan");
    }
    if (op.kind === "find")
      s.result = s.words.includes(word)
        ? "Palabra presente"
        : s.trie.some((n) => n.prefix === word)
          ? "Existe el prefijo; no es una palabra"
          : "Palabra ausente";
    if (op.kind === "prefix")
      s.result = `Completaciones: ${
        s.words
          .filter((w) => w.startsWith(word))
          .map((w) => w || "ε")
          .join(", ") || "ninguna"
      }`;
  } else if (s.family === "dsu") {
    if (a < 0 || a >= 8 || b < 0 || b >= 8) return [copy(input)];
    const find = (x: number, compress: boolean) => {
      const path: number[] = [];
      while (s.parents[x] !== x) {
        const parent = s.parents[x];
        if (parent === undefined) break;
        path.push(x);
        s.visits++;
        emit(`Seguir padre de ${x}: ${parent}`, [x, parent]);
        x = parent;
      }
      if (compress)
        for (const y of path) {
          s.parents[y] = x;
          emit(`Comprimir ${y} → ${x}; la partición se conserva`, [y, x]);
        }
      return x;
    };
    if (op.kind === "union") {
      let x = find(a, false),
        y = find(b, false);
      if (x !== y) {
        if ((s.sizes[x] ?? 0) < (s.sizes[y] ?? 0)) [x, y] = [y, x];
        s.parents[y] = x;
        s.sizes[x] = (s.sizes[x] ?? 0) + (s.sizes[y] ?? 0);
        emit(`Unir raíz ${y} debajo de ${x}; tamaño ${s.sizes[x]}`, [x, y]);
      } else s.result = "Ya pertenecían al mismo conjunto";
    }
    if (op.kind === "find") s.result = `Representante: ${find(a, false)}`;
    if (op.kind === "compress") s.result = `Representante: ${find(a, true)}`;
    if (op.kind === "example") {
      s.parents = [0, 0, 0, 2, 0, 4, 4, 6];
      s.sizes = [8, 1, 2, 1, 4, 1, 2, 1];
      emit("Uniones de tamaños iguales: busca 7 y comprime su camino");
    }
  } else if (s.family === "graph") {
    if (op.kind === "direction") {
      s.directed = !s.directed;
      if (s.directed)
        s.edges = s.edges.flatMap((e) => [
          e,
          { from: e.to, to: e.from, weight: e.weight },
        ]);
      else {
        const byPair = new Map<string, Edge>();
        for (const e of s.edges) {
          const from = Math.min(e.from, e.to),
            to = Math.max(e.from, e.to);
          byPair.set(`${from}:${to}`, { from, to, weight: e.weight });
        }
        s.edges = [...byPair.values()];
      }
      emit(
        "Cambiar de convención; al unir sentidos prevalece el último peso de cada par",
      );
    }
    if (
      ["insert", "remove"].includes(op.kind) &&
      a >= 0 &&
      a < 5 &&
      b >= 0 &&
      b < 5 &&
      a !== b
    ) {
      const from = s.directed ? a : Math.min(a, b),
        to = s.directed ? b : Math.max(a, b);
      s.edges = s.edges.filter((e) => e.from !== from || e.to !== to);
      if (op.kind === "insert") s.edges.push({ from, to, weight: value });
      emit(
        op.kind === "insert"
          ? "Actualizar arista en las tres representaciones"
          : "Retirar arista de las tres representaciones",
        [a, b],
      );
    }
    if (a === b && ["insert", "remove"].includes(op.kind))
      s.result = "Este contrato usa grafos sin lazos";
  } else {
    const l = Math.min(8, Math.max(0, a)),
      r = Math.min(8, Math.max(l, b));
    const node = (id: number) => s.segments.find((n) => n.id === id)!;
    const apply = (n: RangeNode, d: number) => {
      n.sum += d * (n.r - n.l);
      if (n.r - n.l > 1) n.lazy += d;
    };
    const push = (n: RangeNode) => {
      if (n.lazy && n.r - n.l > 1) {
        const d = n.lazy;
        apply(node(n.id * 2), d);
        apply(node(n.id * 2 + 1), d);
        n.lazy = 0;
        emit(`Propagar +${d} a los hijos de [${n.l}, ${n.r})`, [n.id]);
      }
    };
    const query = (id: number): number => {
      const n = node(id);
      s.visits++;
      if (r <= n.l || n.r <= l) return 0;
      if (l <= n.l && n.r <= r) {
        emit(`Usar agregado [${n.l}, ${n.r}) = ${n.sum}`, [id]);
        return n.sum;
      }
      push(n);
      return query(id * 2) + query(id * 2 + 1);
    };
    const add = (id: number) => {
      const n = node(id);
      s.visits++;
      if (r <= n.l || n.r <= l) return;
      if (l <= n.l && n.r <= r) {
        apply(n, value);
        emit(
          `Sumar ${value} × ${n.r - n.l} a [${n.l}, ${n.r}); etiqueta pendiente ${n.lazy}`,
          [id],
        );
        return;
      }
      push(n);
      add(id * 2);
      add(id * 2 + 1);
      n.sum = node(id * 2).sum + node(id * 2 + 1).sum;
      emit(`Recombinar [${n.l}, ${n.r})`, [id]);
    };
    if (op.kind === "query")
      s.result = `Suma [${l}, ${r}) = ${l === r ? 0 : query(1)}`;
    if (op.kind === "add") {
      if (l < r) add(1);
      for (let i = l; i < r; i++) {
        s.values[i] = (s.values[i] ?? 0) + value;
        for (let j = i + 1; j < s.bit.length; j += j & -j)
          s.bit[j] = (s.bit[j] ?? 0) + value;
      }
    }
    if (op.kind === "point" && l < 8) {
      s.values[l] = (s.values[l] ?? 0) + value;
      for (let j = l + 1; j < s.bit.length; j += j & -j) {
        s.bit[j] = (s.bit[j] ?? 0) + value;
        s.visits++;
        emit(`Actualizar Fenwick[${j}]; siguiente j += lowbit(j)`, [j]);
      }
      const bit = s.bit.slice();
      rebuildRange(s);
      s.bit = bit;
    }
    if (op.kind === "prefix") {
      let sum = 0;
      for (let j = r; j > 0; j -= j & -j) {
        const part = s.bit[j] ?? 0;
        sum += part;
        s.visits++;
        emit(`Tomar Fenwick[${j}] = ${part}; j -= lowbit(j)`, [j]);
      }
      s.result = `Prefijo [0, ${r}) = ${sum}`;
    }
  }
  emit(
    s.result || "Operación terminada; comprueba las invariantes",
    s.active,
    true,
  );
  return steps;
}
