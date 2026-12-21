sealed interface EstadoSesion {
    data object Anonimo : EstadoSesion
    data class Autenticado(val sesion: Sesion) : EstadoSesion
}

fun renovar(estado: EstadoSesion) = when (estado) {
    is EstadoSesion.Anonimo -> Unit
    is EstadoSesion.Autenticado -> repo.renovar(estado.sesion.token)
}
