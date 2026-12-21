class Nodo<T>(val valor: T, val izq: Nodo<T>? = null, val der: Nodo<T>? = null)

fun <T> Nodo<T>.enOrden(): Sequence<T> = sequence {
    izq?.let { yieldAll(it.enOrden()) }
    yield(valor)
    der?.let { yieldAll(it.enOrden()) }
}

val paginas = sequence {
    var cursor: String? = null
    do {
        val pagina = descargar(cursor)
        yieldAll(pagina.items)
        cursor = pagina.siguiente
    } while (cursor != null)
}
