data class PerfilState(val nombre: String = "", val contenido: Contenido = Contenido.Cargando)

sealed interface PerfilIntent {
    data object Cargar : PerfilIntent
    data class NombreCambiado(val texto: String) : PerfilIntent
}

class PerfilViewModel : ViewModel() {
    private val _state = MutableStateFlow(PerfilState())
    val state: StateFlow<PerfilState> = _state.asStateFlow()

    fun onIntent(intent: PerfilIntent) = _state.update { reduce(it, intent) }
}
