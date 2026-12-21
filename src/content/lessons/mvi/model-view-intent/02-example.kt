// El Model: una unica foto inmutable de la pantalla
data class ContadorState(val cuenta: Int = 0)

// El Intent: la intencion del usuario, modelada como dato
sealed interface ContadorIntent {
    data object Incrementar : ContadorIntent
    data object Decrementar : ContadorIntent
}

class ContadorViewModel : ViewModel() {
    private val _state = MutableStateFlow(ContadorState())
    val state: StateFlow<ContadorState> = _state.asStateFlow()

    // Punto de entrada unico: la intencion entra, el estado nuevo sale
    fun onIntent(intent: ContadorIntent) = _state.update { s ->
        when (intent) {
            ContadorIntent.Incrementar -> s.copy(cuenta = s.cuenta + 1)
            ContadorIntent.Decrementar -> s.copy(cuenta = s.cuenta - 1)
        }
    }
}
