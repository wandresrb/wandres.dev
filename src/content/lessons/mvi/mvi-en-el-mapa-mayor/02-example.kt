// La idea de Elm expresada en Kotlin: reducir devuelve estado Y comandos
data class Salida<S, C>(val estado: S, val comandos: List<C> = emptyList())

fun reducir(estado: PerfilState, intent: PerfilIntent): Salida<PerfilState, PerfilCmd> =
    when (intent) {
        is PerfilIntent.Reintentar -> Salida(
            estado = estado.copy(cargando = true, error = null),
            comandos = listOf(PerfilCmd.PedirPerfil(estado.id)),
        )
        is PerfilIntent.PerfilRecibido ->
            Salida(estado.copy(cargando = false, perfil = intent.perfil))
    }
