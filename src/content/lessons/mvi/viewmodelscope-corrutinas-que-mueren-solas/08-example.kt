// Un intent que colecciona para siempre: nunca tendrás que cancelarlo
fun observarMensajes() = intent {
    repo.mensajesFlow(state.chatId).collect { lista ->
        reduce { state.copy(mensajes = lista) }
    }
}
