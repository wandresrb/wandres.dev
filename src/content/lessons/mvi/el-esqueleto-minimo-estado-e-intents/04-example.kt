sealed interface CarritoIntent {
    data object Cargar : CarritoIntent
    data class CambiarCantidad(val id: String, val cantidad: Int) : CarritoIntent
    data class Borrar(val id: String) : CarritoIntent
}

fun procesar(intent: CarritoIntent) {
    when (intent) {
        CarritoIntent.Cargar -> cargar()
        is CarritoIntent.CambiarCantidad -> cambiarCantidad(intent.id, intent.cantidad)
        is CarritoIntent.Borrar -> borrar(intent.id)
    }
}
