// MVI: un solo estado inmutable, reemplazado de una pieza.
data class PerfilState(
    val nombre: String = "",
    val contenido: Contenido = Contenido.Cargando,
)

class PerfilViewModel : ViewModel() {
    private val _state = MutableStateFlow(PerfilState())
    val state: StateFlow<PerfilState> = _state.asStateFlow()

    fun onIntent(intent: PerfilIntent) = _state.update { reduce(it, intent) }
}
