fun marcarLeido(id: MensajeId) = intent {
    val instante = reloj.ahora()        // dependencia inyectada, fuera del reductor
    reduce {
        state.copy(
            mensajes = state.mensajes.map { m ->
                if (m.id == id) m.copy(leidoEn = instante) else m
            },
        )
    }
    repo.marcarLeido(id, instante)      // el trabajo sucio, despues
}
