// Tres afirmaciones distintas sobre el mundo, verificadas por el compilador.
sealed interface Resultado                    // el conjunto de casos esta cerrado
data class Exito(val valor: Int) : Resultado
data class Fallo(val causa: String) : Resultado

fun abortar(motivo: String): Nothing = error(motivo)   // esto no retorna nunca

fun describir(r: Resultado): String = when (r) {       // exhaustivo sin rama else
    is Exito -> "valor ${r.valor}"
    is Fallo -> abortar(r.causa)
}
