// 1. El estado: un valor inmutable, comparable por igualdad
data class PerfilState(
    val cargando: Boolean = false,
    val perfil: Perfil? = null,
    val error: String? = null,
)

// 2. Las intenciones: un tipo cerrado con todo lo que puede ocurrir
sealed interface PerfilIntent {
    data object PantallaMostrada : PerfilIntent
    data class SeguirPulsado(val id: String) : PerfilIntent
}

// 3. Los efectos: lo que sale una sola vez y no se relee
sealed interface PerfilEfecto {
    data class Avisar(val mensaje: String) : PerfilEfecto
    data object VolverAtras : PerfilEfecto
}

// 4. El reductor: funcion libre, pura, total
fun reducir(estado: PerfilState, intent: PerfilIntent): PerfilState = when (intent) {
    PerfilIntent.PantallaMostrada -> estado.copy(cargando = true, error = null)
    is PerfilIntent.SeguirPulsado -> estado
}
