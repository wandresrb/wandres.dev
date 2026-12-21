// MVVM con flujos sueltos: nada impide cargando y error a la vez
val cargando: StateFlow<Boolean>
val datos: StateFlow<List<Pedido>>
val error: StateFlow<String?>

// MVI con estado sellado: la combinacion imposible no se puede escribir
sealed interface PedidosState {
    data object Cargando : PedidosState
    data class Contenido(val pedidos: List<Pedido>) : PedidosState
    data class Error(val mensaje: String) : PedidosState
}
