fun transferir(origen: Long, destino: Long, importe: Long) { /* ... */ }

fun main() {
    val cuentaOrigen = 100_234L
    val cuentaDestino = 998_001L
    val centimos = 5_000L

    transferir(cuentaDestino, cuentaOrigen, centimos)   // compila, y esta al reves
}
