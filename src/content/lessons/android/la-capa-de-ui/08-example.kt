class DetalleViewModel(
    private val repo: ArticuloRepository,
    handle: SavedStateHandle,
) : ViewModel() {

    private val id: ArticuloId = checkNotNull(handle["articuloId"])

    val estado: StateFlow<DetalleUiState> = repo.observar(id)
        .map { articulo -> DetalleUiState(articulo = articulo) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), DetalleUiState(cargando = true))

    fun refrescar() = viewModelScope.launch { repo.refrescar(id) }
}
