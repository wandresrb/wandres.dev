const esCicloHamiltoniano = (c: string[], ady: Map<string, Set<string>>) =>
  c.length === ady.size &&
  new Set(c).size === c.length &&
  c.every((v, i) => ady.get(v)?.has(c[(i + 1) % c.length]) ?? false)
