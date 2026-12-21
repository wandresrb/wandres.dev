// Cuatro familias, un solo error de categoria
data class MalState(
    val pagoConfirmado: Boolean = false,      // booleano de exito
    val destinoPendiente: String? = null,     // identificador de destino
    val disparosDeAviso: Int = 0,             // contador de disparos
    val instanteUltimoError: Long? = null,    // marca temporal
)
