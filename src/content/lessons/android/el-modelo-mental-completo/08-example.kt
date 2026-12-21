sealed interface DetalleUiState {
    data object Cargando : DetalleUiState
    data class Error(val mensaje: TextoUi, val reintentable: Boolean) : DetalleUiState
    data class Contenido(val pedido: Pedido, val sincronizando: Boolean) : DetalleUiState
}
