fun cargarPortada() = intent {
    supervisorScope {
        launch { runCatching { repo.destacados() }
            .onSuccess { d -> reduce { state.copy(destacados = d) } }
            .onFailure { reduce { state.copy(fallo = state.fallo + "destacados") } } }
        launch { runCatching { repo.recientes() }
            .onSuccess { r -> reduce { state.copy(recientes = r) } }
            .onFailure { reduce { state.copy(fallo = state.fallo + "recientes") } } }
    }
}
