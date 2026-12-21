@Composable
private fun Contenido(resumen: ResumenTareas) {
    val tamano = LocalSize.current
    when {
        tamano.height < 130.dp -> UnaLinea(resumen.pendientes)
        tamano.width < 250.dp -> ResumenConAccion(resumen)
        else -> ListaCorta(resumen, maximo = 5)
    }
}
