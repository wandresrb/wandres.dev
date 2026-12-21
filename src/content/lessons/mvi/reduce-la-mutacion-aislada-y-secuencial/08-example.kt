fun refrescar() = intent {
    reduce { state.copy(fase = Fase.Cargando, error = null) }   // estado coherente 1
    val resultado = runCatching { repo.leer() }
    reduce {
        resultado.fold(
            onSuccess = { datos -> state.copy(fase = Fase.Listo, items = datos) },
            onFailure = { e -> state.copy(fase = Fase.Fallo, error = e.visible()) },
        )
    }                                                            // estado coherente 2
}
