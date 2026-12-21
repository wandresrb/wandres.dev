class Registro {
    private val entradas = mutableListOf<Entrada>()

    // 1. Copia: independiente, coste proporcional al tamano en cada llamada
    fun instantanea(): List<Entrada> = entradas.toList()

    // 2. Vista viva: sin copia, refleja cambios, no admite conversion descendente
    val vista: List<Entrada> = object : AbstractList<Entrada>() {
        override val size: Int get() = entradas.size
        override fun get(index: Int): Entrada = entradas[index]
    }

    // 3. Perezosa: no promete tamano ni repeticion, solo recorrido
    fun comoSecuencia(): Sequence<Entrada> = entradas.asSequence()

    // 4. Deshonesta: es la misma instancia, una conversion basta para escribirla
    val fuga: List<Entrada> get() = entradas
}
