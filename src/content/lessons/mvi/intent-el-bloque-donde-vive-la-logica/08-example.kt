fun guardar() = intent {
    reduce { state.copy(guardando = true) }
    val resultado = runCatching { repo.guardar(state.borrador) }
    resultado
        .onSuccess { reduce { state.copy(guardando = false, guardado = true) } }
        .onFailure { error ->
            reduce { state.copy(guardando = false, error = error.mensajeVisible()) }
            postSideEffect(EdicionEffect.AvisarFalloAlGuardar)
        }
}
