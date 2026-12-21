@Suppress("UNCHECKED_CAST")
fun <T> comoLista(valor: Any): List<T> = valor as List<T>

val enteros: List<Int> = listOf(1, 2, 3)
val falsas: List<String> = comoLista(enteros)   // pasa sin protestar
// falsas.first().length                        // ClassCastException aqui, no antes
