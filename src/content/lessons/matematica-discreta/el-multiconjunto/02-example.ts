type Bolsa = Map<string, number>

const anadir = (b: Bolsa, x: string, n = 1) => b.set(x, (b.get(x) ?? 0) + n)
const cardinal = (b: Bolsa) => [...b.values()].reduce((s, n) => s + n, 0)

const iguales = (a: Bolsa, b: Bolsa) =>
  a.size === b.size && [...a].every(([x, n]) => b.get(x) === n)
