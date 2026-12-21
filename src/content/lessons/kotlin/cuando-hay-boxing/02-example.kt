@JvmInline value class IdCuenta(val valor: Long)

fun directo(id: IdCuenta): Long = id.valor          // plano: recibe un Long

fun <T> generico(x: T): T = x

fun demo(id: IdCuenta) {
    directo(id)                 // sin instancia
    generico(id)                // instancia creada para cruzar la frontera generica
}
