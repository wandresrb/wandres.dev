class ContadorViewModel : ViewModel() {
    private val _state = MutableStateFlow(ContadorState())
    val state: StateFlow<ContadorState> = _state.asStateFlow()

    // Punto de entrada unico: publica el estado nuevo de forma atomica.
    fun onIntent(intent: ContadorIntent) {
        _state.update { actual -> reduce(actual, intent) }
    }
}
