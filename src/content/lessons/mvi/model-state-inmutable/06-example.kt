class TareasViewModel : ViewModel() {
    // Valor inicial obligatorio: un StateFlow siempre tiene un estado actual
    private val _state = MutableStateFlow(TareasState())
    val state: StateFlow<TareasState> = _state.asStateFlow()
}
