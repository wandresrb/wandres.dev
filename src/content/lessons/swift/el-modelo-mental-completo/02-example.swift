// Escala instante: dos accesos exclusivos solapados. Error de compilacion.
var puntos = [1, 2, 3]
// swap(&puntos[0], &puntos[0])

// Escala tiempo: dos accesos exclusivos que no se solapan en el texto
// pero si en la ejecucion. En modo estricto, tambien error de compilacion.
final class Contador { var n = 0 }
let c = Contador()
// Task { c.n += 1 }
// Task { c.n += 1 }
