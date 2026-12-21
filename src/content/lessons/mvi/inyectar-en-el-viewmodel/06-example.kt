@HiltViewModel
class DetalleViewModel @Inject constructor(
    private val repositorio: RepositorioPedidos,
    estadoGuardado: SavedStateHandle,
) : ViewModel(), ContainerHost<DetalleState, DetalleEfecto> {

    private val pedidoId: String = checkNotNull(estadoGuardado["pedidoId"])

    override val container = container<DetalleState, DetalleEfecto>(DetalleState(pedidoId)) {
        cargar()
    }

    private fun cargar() = intent {
        val pedido = repositorio.obtener(pedidoId)
        reduce { state.copy(pedido = pedido) }
    }
}
