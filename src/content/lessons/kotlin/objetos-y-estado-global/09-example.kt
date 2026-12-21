// Legitimo: la unicidad es parte del significado
sealed interface Resultado<out T> {
    data class Ok<T>(val valor: T) : Resultado<T>
    data object Pendiente : Resultado<Nothing>       // no hay dos pendientes distintos
}

// Pereza: la unicidad es una suposicion sobre el despliegue
object ClienteApi {
    private val http = HttpClient()
    fun trae(ruta: String): String = http.get(ruta)  // que servidor, cual timeout, como se cierra
}
