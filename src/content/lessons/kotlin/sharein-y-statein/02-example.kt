private val fuenteCara: Flow<Cotizacion> = callbackFlow { /* un socket */ }

val cotizaciones: SharedFlow<Cotizacion> = fuenteCara.shareIn(
    scope = ambitoDelServicio,
    started = SharingStarted.WhileSubscribed(5_000),
    replay = 1,
)

val ultimaCotizacion: StateFlow<Cotizacion?> = fuenteCara.stateIn(
    scope = ambitoDelServicio,
    started = SharingStarted.WhileSubscribed(5_000),
    initialValue = null,
)
