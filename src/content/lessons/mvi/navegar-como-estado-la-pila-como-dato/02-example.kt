@JvmInline
value class Pila(val destinos: List<Ruta>) {
    val cima: Ruta get() = destinos.last()

    fun empujar(r: Ruta) = Pila(destinos + r)
    fun sacar() = if (destinos.size > 1) Pila(destinos.dropLast(1)) else this
    fun reemplazar(r: Ruta) = Pila(destinos.dropLast(1) + r)
    fun hasta(r: Ruta) = Pila(destinos.takeWhile { it != r } + r)
}

data class AppState(
    val pila: Pila = Pila(listOf(Inicio)),
    val sesion: Sesion? = null,
)
