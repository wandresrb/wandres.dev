class BusquedaViewModel(
    private val repo: BusquedaRepo,
    private val historial: HistorialRepo,
) : ContainerHost<BusquedaState, BusquedaEffect>, ViewModel() {

    override val container = container<BusquedaState, BusquedaEffect>(
        initialState = BusquedaState(),
        onCreate = { precargarHistorial() },
    )

    fun buscar(termino: String) = intent { /* ... */ }
    fun limpiar() = intent { /* ... */ }
    private fun precargarHistorial() = intent { /* ... */ }
}
