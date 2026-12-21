fun <T> primeroOPorDefecto(lista: List<T>, alternativa: T): T =
    lista.firstOrNull() ?: alternativa

class Caja<T>(private var contenido: T) {
    fun leer(): T = contenido
    fun escribir(valor: T) { contenido = valor }
}

fun <T> Caja<T>.duplicar(): Pair<T, T> = leer() to leer()
