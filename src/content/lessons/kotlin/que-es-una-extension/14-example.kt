class Cuenta(private val saldoCentimos: Long) {
    val saldo: Long get() = saldoCentimos
}

// Error: cannot access saldoCentimos, it is private in Cuenta
fun Cuenta.enEuros(): Double = saldoCentimos / 100.0

// Correcto: solo la API publica
fun Cuenta.enEurosOk(): Double = saldo / 100.0
