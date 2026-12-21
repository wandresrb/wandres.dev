type P = [number, number]

const lado = (a: P, b: P, c: P) =>
  Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))

const seCruzan = (a: P, b: P, c: P, d: P) =>
  lado(a, b, c) * lado(a, b, d) < 0 && lado(c, d, a) * lado(c, d, b) < 0

// Las diagonales del cuadrado se cruzan; dos lados opuestos no.
seCruzan([0, 0], [1, 1], [1, 0], [0, 1]) // true
seCruzan([0, 0], [1, 0], [0, 1], [1, 1]) // false
