sealed interface EstadoAvatar {
    data object SinFoto : EstadoAvatar
    data object Cargando : EstadoAvatar
    data class Fallo(val reintentable: Boolean) : EstadoAvatar
    data class Listo(val url: String) : EstadoAvatar
}
