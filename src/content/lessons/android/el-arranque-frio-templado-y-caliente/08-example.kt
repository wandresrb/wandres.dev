@Composable
fun PantallaInicio(estado: EstadoInicio, actividad: ComponentActivity) {
    // Se avisa cuando hay contenido real, no cuando hay un esqueleto
    LaunchedEffect(estado) {
        if (estado is EstadoInicio.ConDatos) actividad.reportFullyDrawn()
    }
    when (estado) {
        EstadoInicio.Cargando -> Esqueleto()
        is EstadoInicio.ConDatos -> Contenido(estado.elementos)
    }
}
