@HiltViewModel
class PedidoViewModel @Inject constructor(
    private val repositorio: RepositorioPedidos,
    private val calcularEnvio: CalcularEnvio,
    private val reloj: Reloj,
) : ViewModel(), ContainerHost<PedidoState, PedidoEfecto> {

    override val container = container<PedidoState, PedidoEfecto>(PedidoState())

    fun confirmar() = intent {
        reduce { state.copy(enviando = true) }
        val envio = calcularEnvio(state.lineas)
        val pedido = repositorio.crear(state.lineas, envio, reloj.ahora())
        reduce { state.copy(enviando = false, confirmado = pedido.id) }
        postSideEffect(PedidoEfecto.IrAResumen(pedido.id))
    }
}
