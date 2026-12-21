// Grado intermedio: un estado unico, metodos en vez de intents
data class AjustesState(
    val notificaciones: Boolean = false,
    val guardando: Boolean = false,
)

class AjustesViewModel(private val repo: AjustesRepository) : ViewModel() {
    private val _estado = MutableStateFlow(AjustesState())
    val estado: StateFlow<AjustesState> = _estado.asStateFlow()

    fun alternarNotificaciones(valor: Boolean) = viewModelScope.launch {
        _estado.update { it.copy(guardando = true) }
        repo.guardar(valor)
        _estado.update { it.copy(notificaciones = valor, guardando = false) }
    }
}
