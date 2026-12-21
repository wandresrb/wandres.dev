function iterativa(n: number) {
  let [a, b] = [2, 5]                                     // a_0 y a_1
  for (let k = 2; k <= n; k++) [a, b] = [b, 5 * b - 6 * a]
  return n === 0 ? a : b
}

const cerrada = (n: number) => 2 ** n + 3 ** n

const fallos = Array.from({ length: 26 }, (_, n) => n).filter((n) => iterativa(n) !== cerrada(n))
// []  ->  coinciden hasta n = 25
