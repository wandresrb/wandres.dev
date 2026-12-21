fun cargarPerfil(id: String) = intent {
    reduce { state.copy(cargando = true, error = null) }
    val resultado = runCatching { repositorio.perfil(id) }  // suspende aqui
    reduce {
        resultado.fold(
            onSuccess = { state.copy(cargando = false, perfil = it) },
            onFailure = { state.copy(cargando = false, error = it.mensajeUsuario()) },
        )
    }
    resultado.onFailure { postSideEffect(PerfilEfecto.Avisar("No se pudo cargar")) }
}
