@JvmInline value class IdCuenta(val valor: Long)

inline fun conId(id: IdCuenta, bloque: (IdCuenta) -> Unit) = bloque(id)   // sin envolver

fun registrar(accion: (IdCuenta) -> Unit) { }   // la lambda es generica: envuelve
