function iterativa(n: number) {
  const a = [1, 9]                                                  // a_0 y a_1
  for (let k = 2; k <= n; k++) a.push(6 * a[k - 1] - 9 * a[k - 2])
  return a[n]
}

const cerrada = (n: number) => (1 + 2 * n) * 3 ** n

const fallos = Array.from({ length: 18 }, (_, n) => n).filter((n) => iterativa(n) !== cerrada(n))
// []  ->  coinciden hasta n = 17
