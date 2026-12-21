@Composable
fun Contenido() {
    val configuracion = LocalConfiguration.current           // se recompone al cambiar
    val ancho = configuracion.screenWidthDp

    // mejor aun: razonar en clases de tamano, no en pixeles ni en orientacion
    val clase = calculateWindowSizeClass(actividad).widthSizeClass
    if (clase == WindowWidthSizeClass.Expanded) DosPaneles() else UnPanel()
}
