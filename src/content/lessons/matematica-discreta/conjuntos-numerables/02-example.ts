const entero = (n: number) => (n % 2 === 0 ? n / 2 : -(n + 1) / 2)
const posicion = (z: number) => (z >= 0 ? 2 * z : -2 * z - 1)

entero(posicion(-7)) === -7 // true, y lo mismo para cualquier otro
