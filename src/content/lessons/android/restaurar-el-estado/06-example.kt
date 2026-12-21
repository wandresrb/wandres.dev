class BusquedaViewModel(
    private val repo: Repo,
    private val handle: SavedStateHandle,
) : ViewModel() {

    // sobrevive a la rotacion y a la muerte del proceso
    val consulta: StateFlow<String> = handle.getStateFlow(CLAVE, "")

    fun escribir(texto: String) { handle[CLAVE] = texto }

    val resultados: StateFlow<List<Item>> = consulta
        .debounce(300)
        .flatMapLatest { texto -> repo.buscar(texto) }   // se reconstruye, no se guarda
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    private companion object { const val CLAVE = "consulta" }
}
