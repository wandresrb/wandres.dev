class ContadorViewModel(
    private val api: Api,
    private val scope: CoroutineScope,
) {
    private val intenciones = MutableSharedFlow<Intencion>()

    val estado: StateFlow<Estado> =
        intenciones
            .scan(Estado()) { acc, intencion -> reducir(acc, intencion) }
            .stateIn(scope, SharingStarted.WhileSubscribed(5_000), Estado())

    fun enviar(intencion: Intencion) {
        scope.launch { intenciones.emit(intencion) }
        if (intencion is Intencion.PedirDato) {
            scope.launch {
                val resultado = runCatching { api.hecho() }
                intenciones.emit(
                    resultado.fold(
                        onSuccess = { Intencion.DatoRecibido(it) },
                        onFailure = { Intencion.Fallo(it.message ?: "error") },
                    )
                )
            }
        }
    }
}
