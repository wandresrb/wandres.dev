// La combinación de índice N entre las de tamaño k, ordenadas por su mayor
// elemento. binom es el coeficiente binomial implementado en el nivel 19.
function combinacionNumero(N: number, k: number): number[] {
  const c: number[] = []
  for (let i = k; i >= 1; i--) {
    let m = i - 1
    while (binom(m + 1, i) <= N) m++
    c.push(m)
    N -= binom(m, i)
  }
  return c
}

combinacionNumero(9, 3) // [4, 3, 2]
