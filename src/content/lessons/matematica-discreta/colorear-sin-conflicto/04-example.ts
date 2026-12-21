type Grafo = Map<string, string[]>

const esPropio = (g: Grafo, c: Map<string, number>) =>
  [...g].every(([u, vecinos]) =>
    c.has(u) && vecinos.every((v) => c.get(u) !== c.get(v)))

const cuantosColores = (c: Map<string, number>) => new Set(c.values()).size
