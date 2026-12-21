@JvmInline value class IdCuenta(val valor: Long)

class Indice(private val claves: LongArray) {          // sin envoltorios almacenados

    operator fun get(posicion: Int): IdCuenta = IdCuenta(claves[posicion])

    fun contiene(id: IdCuenta): Boolean = claves.any { it == id.valor }
}
