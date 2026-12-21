class BuscadorViewModel {
    val estado: StateFlow<Estado>
        field = MutableStateFlow(Estado.Inicial)

    val historial: List<String>
        field = mutableListOf<String>()

    fun buscar(q: String) {
        historial.add(q)                 // dentro de la clase es MutableList
        estado.value = Estado.Cargando   // dentro de la clase es MutableStateFlow
    }
}
