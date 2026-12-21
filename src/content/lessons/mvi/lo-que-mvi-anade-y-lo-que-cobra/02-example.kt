class BusquedaViewModel(private val repo: Repo) : ViewModel() {
    private val _state = MutableStateFlow(BusquedaState())
    val state: StateFlow<BusquedaState> = _state.asStateFlow()   // unica salida

    fun onIntent(intent: BusquedaIntent) { /* unica entrada */ }
}
