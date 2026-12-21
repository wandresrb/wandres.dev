// El n que cabe en un presupuesto, duplicando hasta pasarse.
const tratable = (coste: (n: number) => number, presupuesto: number) => {
  let n = 1
  while (coste(2 * n) <= presupuesto) n *= 2
  return n
}

tratable((n) => n * Math.log2(n), 1e9)  // 33554432
tratable((n) => n ** 2, 1e9)            // 16384
