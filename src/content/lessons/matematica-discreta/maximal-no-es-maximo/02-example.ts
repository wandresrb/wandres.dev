type Leq<T> = (a: T, b: T) => boolean

const maximales = <T>(xs: T[], leq: Leq<T>): T[] =>
  xs.filter((m) => !xs.some((x) => x !== m && leq(m, x)))

const maximo = <T>(xs: T[], leq: Leq<T>): T | undefined =>
  xs.find((m) => xs.every((x) => leq(x, m)))

maximales([2, 3, 4, 9], (a, b) => b % a === 0) // [4, 9]
maximo([2, 3, 4, 9], (a, b) => b % a === 0) // undefined
