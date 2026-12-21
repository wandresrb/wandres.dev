class BuscadorViewModel {
    private val _estado = MutableStateFlow<Estado>(Estado.Inicial)
    val estado: StateFlow<Estado> get() = _estado

    private val _historial = mutableListOf<String>()
    val historial: List<String> get() = _historial

    fun buscar(q: String) {
        _historial.add(q)
        _estado.value = Estado.Cargando
    }
}
