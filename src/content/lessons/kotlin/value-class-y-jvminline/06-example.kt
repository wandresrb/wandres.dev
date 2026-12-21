@JvmInline value class IdCuenta(val valor: Long)
@JvmInline value class IdPedido(val valor: Long)

fun buscar(id: IdCuenta): String = "..."
fun buscar(id: IdPedido): String = "..."
