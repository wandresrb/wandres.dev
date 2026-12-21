@Immutable
data class Espaciado(val xs: Dp = 4.dp, val s: Dp = 8.dp, val m: Dp = 16.dp, val l: Dp = 24.dp)

val LocalEspaciado = staticCompositionLocalOf { Espaciado() }

object TemaApp {
    val espaciado: Espaciado
        @Composable @ReadOnlyComposable get() = LocalEspaciado.current
}

@Composable
fun TemaApp(oscuro: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    CompositionLocalProvider(LocalEspaciado provides Espaciado()) {
        MaterialTheme(
            colorScheme = if (oscuro) OscuroMarca else ClaroMarca,
            typography = TipografiaMarca,
            shapes = FormasMarca,
            content = content,
        )
    }
}
