sealed interface Evento {
    data class Abrir(val id: PerfilId) : Evento
    data object Refrescar : Evento
    data object Reintentar : Evento
    data class Llegaron(val perfil: Perfil) : Evento
    data class Rompio(val causa: Throwable) : Evento
}
