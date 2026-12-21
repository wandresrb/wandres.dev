class DetalleViewModel(
    private val estadoGuardado: SavedStateHandle,
    private val repositorio: PedidoRepository,
) : ViewModel() {

    // Sobrevive al cambio de configuracion y a la muerte del proceso.
    private val pedidoId: String = checkNotNull(estadoGuardado["pedidoId"])

    // Sobrevive al cambio de configuracion. Muere con el proceso.
    val estado: StateFlow<DetalleUiState> = repositorio.observar(pedidoId)
        .map(::aUiState)
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), DetalleUiState.Cargando)
}
