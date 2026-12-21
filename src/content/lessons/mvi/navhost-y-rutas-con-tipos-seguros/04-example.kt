class DetalleViewModel(
    savedStateHandle: SavedStateHandle,
    private val repo: PedidoRepo,
) : ContainerHost<DetalleState, DetalleEfecto>, ViewModel() {

    private val args: Detalle = savedStateHandle.toRoute()

    override val container = container<DetalleState, DetalleEfecto>(
        DetalleState(pedidoId = args.pedidoId, resaltado = args.resaltar)
    ) {
        cargar()
    }

    private fun cargar() = intent {
        reduce { state.copy(cargando = true) }
        val pedido = repo.obtener(state.pedidoId)
        reduce { state.copy(cargando = false, pedido = pedido) }
    }
}
