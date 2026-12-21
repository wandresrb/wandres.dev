interface Semirreticulo<T> {
  readonly minimo: T
  readonly join: (a: T, b: T) => T
}

const maximo: Semirreticulo<number> = { minimo: 0, join: Math.max }
const union: Semirreticulo<Set<string>> = {
  minimo: new Set(),
  join: (a, b) => new Set([...a, ...b]),
}
