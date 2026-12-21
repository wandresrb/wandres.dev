@Composable
fun TemaApp(oscuro: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    val contexto = LocalContext.current
    val dinamicoDisponible = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
    val esquema = when {
        dinamicoDisponible && oscuro -> dynamicDarkColorScheme(contexto)
        dinamicoDisponible -> dynamicLightColorScheme(contexto)
        oscuro -> ColoresMarcaOscuro
        else -> ColoresMarcaClaro
    }
    MaterialTheme(colorScheme = esquema, typography = TipografiaApp, content = content)
}
