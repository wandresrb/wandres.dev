class RepositorioCotizaciones(private val ambito: CoroutineScope) {
    // Frío hacia fuera: cada consumidor decide cuándo y cuánto.
    fun historico(dia: Fecha): Flow<Cotizacion> = fuente.historico(dia)

    // Caliente hacia fuera: el repositorio posee la conexión y la comparte.
    val enVivo: StateFlow<Cotizacion?> = fuente.enVivo()
        .stateIn(ambito, SharingStarted.WhileSubscribed(5_000), null)
}
