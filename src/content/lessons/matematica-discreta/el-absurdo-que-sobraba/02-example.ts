// menorDivisor es el de la leccion 7.3
const primoNuevo = (conocidos: number[]) =>
  menorDivisor(conocidos.reduce((a, p) => a * p, 1) + 1)

primoNuevo([2, 3, 5, 7, 11, 13])   // 59
primoNuevo([7, 11])                // 7 * 11 + 1 = 78, y su menor divisor es 2
