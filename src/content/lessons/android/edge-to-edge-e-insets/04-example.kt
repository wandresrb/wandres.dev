// La apariencia de los iconos se ajusta cuando cambia el fondo bajo la barra.
val vista = LocalView.current
val claro = !isSystemInDarkTheme()
SideEffect {
    val ventana = (vista.context as Activity).window
    WindowCompat.getInsetsController(ventana, vista).isAppearanceLightStatusBars = claro
}
