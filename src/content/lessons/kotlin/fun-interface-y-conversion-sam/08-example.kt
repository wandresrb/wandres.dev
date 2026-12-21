// Cada llamada envuelve el Int y desenvuelve el Boolean.
val caro: (Int) -> Boolean = { it % 2 == 0 }

// Ninguna envoltura: la firma usa el primitivo.
fun interface PredicadoInt {
    fun test(valor: Int): Boolean
}
val barato = PredicadoInt { it % 2 == 0 }
