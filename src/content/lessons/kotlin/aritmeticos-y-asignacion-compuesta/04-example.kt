@JvmInline
value class Saldo(val centimos: Long) {
    operator fun unaryMinus() = Saldo(-centimos)
    operator fun not() = Saldo(0)                  // legible solo si el dominio lo justifica
}

val deuda = -saldo        // saldo.unaryMinus()
