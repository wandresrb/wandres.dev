@Composable
fun RaizDeLaApp(contenido: @Composable (WindowSizeClass) -> Unit) {
    val info = currentWindowAdaptiveInfo()
    val clase = info.windowSizeClass
    contenido(clase)
}
