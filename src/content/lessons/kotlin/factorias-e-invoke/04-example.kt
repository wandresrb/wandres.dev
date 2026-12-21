class Duracion private constructor(val nanos: Long) {
    companion object {
        private val CACHE = Array(1024) { Duracion(it.toLong()) }

        operator fun invoke(nanos: Long): Duracion =
            if (nanos in 0 until 1024) CACHE[nanos.toInt()] else Duracion(nanos)
    }
}

val d = Duracion(42)   // parece un constructor, es Duracion.Companion.invoke
