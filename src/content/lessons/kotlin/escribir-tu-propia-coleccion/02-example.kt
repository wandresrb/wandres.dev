class Anillo<T>(private val elementos: List<T>, private val vueltas: Int) {
    operator fun iterator(): Iterator<T> = object : Iterator<T> {
        private var restantes = elementos.size * vueltas
        private var i = 0
        override fun hasNext(): Boolean = restantes > 0
        override fun next(): T {
            if (!hasNext()) throw NoSuchElementException()
            restantes--
            return elementos[i++ % elementos.size]
        }
    }
}

for (x in Anillo(listOf("a", "b"), 3)) print(x)   // ababab
