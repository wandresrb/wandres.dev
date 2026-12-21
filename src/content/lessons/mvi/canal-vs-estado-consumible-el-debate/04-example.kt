data class PedidoState(
    val cargando: Boolean = false,
    // Critico: debe sobrevivir a la muerte del proceso
    val confirmacionPendiente: Confirmacion? = null,
)

sealed interface PedidoEfecto {
    // Prescindibles: si se pierden, no pasa nada grave
    data class Avisar(val mensaje: String) : PedidoEfecto
    data object VibrarError : PedidoEfecto
}

fun confirmacionVista(id: String) = intent {
    reduce {
        if (state.confirmacionPendiente?.id == id) state.copy(confirmacionPendiente = null)
        else state
    }
}
