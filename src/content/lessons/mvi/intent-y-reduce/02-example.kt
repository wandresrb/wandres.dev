fun cargarPerfil(id: String) = intent {
    reduce { state.copy(cargando = true) }
    val perfil = repo.obtener(id)          // suspende, no bloquea
    reduce { state.copy(cargando = false, perfil = perfil) }
}
