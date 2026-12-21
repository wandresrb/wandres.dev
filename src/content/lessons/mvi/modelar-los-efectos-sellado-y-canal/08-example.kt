class CarritoViewModel(
    private val repo: CarritoRepo,
) : ContainerHost<CarritoState, CarritoEfecto>, ViewModel() {

    override val container = container<CarritoState, CarritoEfecto>(
        initialState = CarritoState(),
    ) {
        cargarInicial()
    }

    private fun cargarInicial() = intent {
        val lineas = repo.lineas()
        reduce { state.copy(lineas = lineas) }
        if (lineas.any { it.sinStock }) {
            postSideEffect(CarritoEfecto.AvisarStockAgotado(lineas.first { it.sinStock }.nombre))
        }
    }
}
