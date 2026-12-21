private suspend fun SimpleSyntax<PerfilState, PerfilEffect>.refrescar() = subIntent {
    reduce { state.copy(cargando = true) }
    val perfil = repo.cargar()
    reduce { state.copy(cargando = false, nombre = perfil.nombre) }
}

fun abrir() = intent { refrescar() }
fun reintentar() = intent { limpiarError(); refrescar() }
