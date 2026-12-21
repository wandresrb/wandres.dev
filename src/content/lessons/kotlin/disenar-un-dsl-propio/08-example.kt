@DslMarker annotation class RutaDsl

@RutaDsl
class RutaBuilder {
    fun get(camino: String, manejador: Contexto.() -> Unit) { /* ... */ }
    fun post(camino: String, manejador: Contexto.() -> Unit) { /* ... */ }
    fun grupo(prefijo: String, bloque: RutaBuilder.() -> Unit) { /* ... */ }
}
