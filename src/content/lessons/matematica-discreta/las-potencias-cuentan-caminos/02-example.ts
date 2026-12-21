type M = number[][]
const mul = (X: M, Y: M): M =>
  X.map(fila => Y[0].map((_, j) => fila.reduce((s, x, t) => s + x * Y[t][j], 0)))

const potencia = (A: M, k: number): M => {
  let r: M = A.map((_, i) => A.map((_, j) => (i === j ? 1 : 0)))
  for (let base = A; k > 0; k >>= 1, base = mul(base, base)) if (k & 1) r = mul(r, base)
  return r
}
// potencia(A, 3)[1][2] === 6
