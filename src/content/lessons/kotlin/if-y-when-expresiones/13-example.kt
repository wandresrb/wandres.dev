sealed interface Estado
data object Cargando : Estado
data class Listo(val n: Int) : Estado
data class Error(val causa: String) : Estado

fun describir(e: Estado): String = when (e) {
    Cargando -> "cargando"
    is Listo -> "listo con ${e.n}"
    is Error -> "error: ${e.causa}"
}   // sin else: el compilador comprueba que están todos
