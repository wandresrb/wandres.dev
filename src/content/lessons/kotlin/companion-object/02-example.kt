class Peticion(val url: String) {
    companion object Fabrica : Comparador<Peticion> {
        private var emitidas = 0

        fun de(url: String): Peticion {
            emitidas++
            return Peticion(url)
        }

        override fun compara(a: Peticion, b: Peticion) = a.url.compareTo(b.url)
    }
}
