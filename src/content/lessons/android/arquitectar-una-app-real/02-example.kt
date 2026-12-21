// :feature:pedidos expone solo esto al resto del mundo.
interface PedidosEntrada {
    val rutaInicial: String
    fun registrarGrafo(builder: NavGraphBuilder, navegar: (Destino) -> Unit)
}

// La implementacion, las pantallas y los ViewModel no salen del modulo.
internal class PedidosEntradaImpl @Inject constructor() : PedidosEntrada { /* ... */ }
