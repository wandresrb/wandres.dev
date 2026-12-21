sealed interface EstadoPantalla {
    data object Inicial : EstadoPantalla
    data object Cargando : EstadoPantalla
    data class Contenido(val perfil: Perfil, val refrescando: Boolean) : EstadoPantalla
    data class Vacio(val motivo: MotivoVacio) : EstadoPantalla
    data class Fallo(val causa: Throwable, val intentos: Int) : EstadoPantalla
}
