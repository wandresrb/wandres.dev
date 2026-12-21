infix fun Int.elevadoA(exp: Int): Int {
    var r = 1
    repeat(exp) { r *= this }
    return r
}

val a = 2 elevadoA 10      // forma infija
val b = 2.elevadoA(10)     // exactamente la misma llamada
