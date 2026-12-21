class RepositorioPedidosFalso(
    private val pedidos: MutableList<Pedido> = mutableListOf(),
    private val fallar: Boolean = false,
) : RepositorioPedidos {
    override suspend fun crear(lineas: List<Linea>, envio: Dinero, fecha: Instant): Pedido {
        if (fallar) error("sin conexion")
        return Pedido(id = "p-${pedidos.size}", lineas = lineas).also { pedidos += it }
    }
}

@Test
fun `un fallo de red deja el estado con error y no confirma`() = runTest {
    val vm = PedidoViewModel(
        repositorio = RepositorioPedidosFalso(fallar = true),
        calcularEnvio = CalcularEnvioFijo(Dinero(500)),
        reloj = RelojFijo(Instant.parse("2026-01-15T10:00:00Z")),
    )
    vm.test(this) {
        expectInitialState()
        containerHost.confirmar()
        expectState { copy(enviando = true) }
        expectState { copy(enviando = false, error = "sin conexion") }
    }
}
