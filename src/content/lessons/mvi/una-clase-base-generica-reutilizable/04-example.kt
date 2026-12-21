class CarritoViewModel(
    private val repo: CarritoRepo,
) : BaseViewModel<CarritoState, CarritoIntent, CarritoEfecto>(CarritoState()) {

    override fun procesar(intent: CarritoIntent) = when (intent) {
        CarritoIntent.Cargar -> cargar()
        is CarritoIntent.Borrar -> borrar(intent.id)
    }

    private fun cargar() = viewModelScope.launch {
        reducir { it.copy(cargando = true) }
        val lineas = repo.lineas()
        reducir { it.copy(cargando = false, lineas = lineas) }
    }
}
