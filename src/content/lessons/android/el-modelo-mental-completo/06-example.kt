@Composable
fun DetallePantalla(viewModel: DetalleViewModel = hiltViewModel()) {
    val estado by viewModel.estado.collectAsStateWithLifecycle()

    when (val actual = estado) {
        DetalleUiState.Cargando -> Cargador()
        is DetalleUiState.Error -> ErrorReintentable(actual.mensaje, viewModel::reintentar)
        is DetalleUiState.Contenido -> Contenido(actual.pedido, onConfirmar = viewModel::confirmar)
    }
}
