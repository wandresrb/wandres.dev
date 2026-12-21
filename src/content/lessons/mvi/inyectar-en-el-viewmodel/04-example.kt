// Antipatron: la clase busca en vez de recibir
class PedidoViewModel : ViewModel() {
    private val repositorio = ServiceLocator.get<RepositorioPedidos>()
    private val calcularEnvio = ServiceLocator.get<CalcularEnvio>()
}

// Correcto: la clase declara y recibe
class PedidoViewModel(
    private val repositorio: RepositorioPedidos,
    private val calcularEnvio: CalcularEnvio,
) : ViewModel()
