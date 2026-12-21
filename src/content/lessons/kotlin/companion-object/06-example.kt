interface Codec<T> {
    fun codifica(v: T): ByteArray

    companion object {
        fun <T> identidad(): Codec<T> = TODO()
    }
}

fun <T> ordena(xs: List<T>, c: Comparador<T>): List<T> = TODO()

val ref: Comparador<Peticion> = Peticion.Fabrica     // el companion es un valor
val ordenado = ordena(listOf(Peticion("b"), Peticion("a")), Peticion.Fabrica)
