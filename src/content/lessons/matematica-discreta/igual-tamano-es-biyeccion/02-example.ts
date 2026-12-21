const doble = (n: number) => 2 * n
const mitad = (p: number) => p / 2

// La comprobacion que define la biyeccion: ida y vuelta es la identidad.
const ok = Array.from({ length: 10_000 }, (_, n) => mitad(doble(n)) === n).every(Boolean)
