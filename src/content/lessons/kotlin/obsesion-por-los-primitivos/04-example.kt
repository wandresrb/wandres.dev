data class IdCuenta(val valor: Long)
data class Centimos(val valor: Long)

fun transferir(origen: IdCuenta, destino: IdCuenta, importe: Centimos) { /* ... */ }
