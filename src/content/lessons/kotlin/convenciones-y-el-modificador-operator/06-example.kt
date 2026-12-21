class Caja(val n: Int) {
    fun plus(otra: Caja) = Caja(n + otra.n)      // función normal
}
// Caja(1) + Caja(2)   error: operator modifier is required

class Marcador {
    operator fun compareTo(otro: Marcador): Boolean = true    // error: debe devolver Int
    operator fun unaryMinus(x: Int) = x                       // error: no admite parámetros
}
