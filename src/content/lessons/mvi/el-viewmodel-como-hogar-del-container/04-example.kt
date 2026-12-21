fun pulsarSeguir() = intent {
    reduce { state.copy(enviando = true) }
    runCatching { repo.seguir(state.usuarioId) }
        .onSuccess { reduce { state.copy(enviando = false, siguiendo = true) } }
        .onFailure {
            reduce { state.copy(enviando = false) }
            postSideEffect(PerfilEfecto.Aviso("No se pudo completar"))
        }
}
