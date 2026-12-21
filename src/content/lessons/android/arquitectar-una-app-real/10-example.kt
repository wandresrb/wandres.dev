@Composable
fun PedidosPantalla(estado: PedidosUiState, alSeleccionar: (String) -> Unit) {
    val ancho = currentWindowAdaptiveInfo().windowSizeClass.windowWidthSizeClass

    // Misma fuente de estado; solo cambia como se coloca en pantalla.
    if (ancho == WindowWidthSizeClass.COMPACT) {
        if (estado.seleccionado == null) Lista(estado, alSeleccionar) else Detalle(estado)
    } else {
        Row {
            Lista(estado, alSeleccionar, Modifier.weight(1f))
            Detalle(estado, Modifier.weight(2f))
        }
    }
}
