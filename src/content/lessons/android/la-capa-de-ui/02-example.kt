data class DetalleUiState(
    val articulo: Articulo? = null,
    val cargando: Boolean = false,
    val error: MensajeError? = null,
    val enFavoritos: Boolean = false,
)
