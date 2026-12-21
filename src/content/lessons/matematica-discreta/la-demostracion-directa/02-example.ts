// Un par es un número acompañado del testigo que lo hace par.
type Par = { n: number; k: number } // invariante: n === 2 * k

const suma = (a: Par, b: Par): Par => ({ n: a.n + b.n, k: a.k + b.k })
