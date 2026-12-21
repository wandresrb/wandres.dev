sealed interface DetalleUiState {
    data object Cargando : DetalleUiState
    data class Contenido(val articulo: Articulo, val refrescando: Boolean) : DetalleUiState
    data class Fallo(val mensaje: MensajeError) : DetalleUiState
}
