class DetalleViewModel(
    private val repo: Repo,
    handle: SavedStateHandle,
) : ViewModel() {

    private val id: String = checkNotNull(handle["id"])

    // se lanza una vez por ViewModel, no una vez por rotacion
    val estado = repo.observar(id)
        .map(::aEstado)
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), Estado.Cargando)
}
