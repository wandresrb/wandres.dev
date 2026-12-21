data class TareasState(
    val cargando: Boolean = false,
    val tareas: List<Tarea> = emptyList(),
    val error: String? = null,
)

class TareasViewModel(private val repo: TareasRepo) : ViewModel() {
    private val _state = MutableStateFlow(TareasState())   // valor inicial obligatorio
    val state: StateFlow<TareasState> = _state.asStateFlow()  // solo lectura hacia fuera

    fun leerAhora(): TareasState = state.value   // acceso sincrono, sin suspender
}
