private object ListaVacia : List<Nothing> {
    override val size: Int get() = 0
    override fun isEmpty(): Boolean = true
    override fun iterator(): Iterator<Nothing> = IteradorVacio
}

fun <T> vacia(): List<T> = ListaVacia   // seguro: Nothing es subtipo de T
