sealed interface Efecto<out A> {
  data object Ninguno : Efecto<Nothing>
  data class Ejecutar<A>(val id: String? = null, val trabajo: suspend (suspend (A) -> Unit) -> Unit) : Efecto<A>
  data class Fusionar<A>(val efectos: List<Efecto<A>>) : Efecto<A>
}

fun interface Reductor<S, A> { fun reducir(estado: S, accion: A): Pair<S, Efecto<A>> }
