data class ContadorState(val cuenta: Int = 0, val paso: Int = 1)

sealed interface ContadorIntent {
    data object Incrementar : ContadorIntent
    data object Decrementar : ContadorIntent
    data class PasoCambiado(val nuevoPaso: Int) : ContadorIntent
}

// reduce: funcion pura, aislada del ViewModel. (estado, intent) -> estado nuevo.
fun reduce(estado: ContadorState, intent: ContadorIntent): ContadorState =
    when (intent) {
        ContadorIntent.Incrementar     -> estado.copy(cuenta = estado.cuenta + estado.paso)
        ContadorIntent.Decrementar     -> estado.copy(cuenta = estado.cuenta - estado.paso)
        is ContadorIntent.PasoCambiado -> estado.copy(paso = intent.nuevoPaso)
    }
