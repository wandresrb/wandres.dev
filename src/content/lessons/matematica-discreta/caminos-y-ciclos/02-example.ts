const esRecorrido = (r: string[], ady: Map<string, Set<string>>) =>
  r.every((v, i) => i === 0 || (ady.get(r[i - 1])?.has(v) ?? false))

const esSimple = (r: string[]) => new Set(r).size === r.length
const longitud = (r: string[]) => r.length - 1
