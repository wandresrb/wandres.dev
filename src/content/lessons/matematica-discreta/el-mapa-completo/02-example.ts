// El tercer puente, en tres líneas: componer es multiplicar en booleano.
const componer = (A: boolean[][], B: boolean[][]) =>
  A.map((fila) => B[0].map((_, j) => fila.some((v, k) => v && B[k][j])))
