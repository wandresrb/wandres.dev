enum class Preferencia { Sistema, Claro, Oscuro }

@Composable
fun esOscuro(preferencia: Preferencia): Boolean = when (preferencia) {
    Preferencia.Sistema -> isSystemInDarkTheme()
    Preferencia.Claro -> false
    Preferencia.Oscuro -> true
}
