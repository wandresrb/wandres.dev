type GCounter = Map<string, number>

const incrementa = (c: GCounter, nodo: string, n = 1): GCounter =>
  new Map(c).set(nodo, (c.get(nodo) ?? 0) + n)

const valor = (c: GCounter): number =>
  [...c.values()].reduce((s, x) => s + x, 0)
