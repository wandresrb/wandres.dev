const iterativa = (n: number) => {
  let a = 0
  for (let k = 1; k <= n; k++) a = 2 * a + k
  return a
}

const conjetura = (n: number) => 2 ** (n + 1) - n - 2

const primeraDiscrepancia = Array.from({ length: 31 }, (_, n) => n)
  .find((n) => iterativa(n) !== conjetura(n))
// undefined  ->  ninguna discrepancia hasta n = 30
