// 1. Suspender y paralelizar: async/await dentro del intent
fun cargar(id: String) = intent {
    reduce { state.copy(cargando = true) }
    coroutineScope {
        val perfil = async { repo.perfil(id) }   // suspende, no bloquea
        val posts  = async { repo.posts(id) }
        reduce { state.copy(perfil = perfil.await(), posts = posts.await(), cargando = false) }
    }
}

// 2. Coleccionar un Flow vivo: el intent no termina, reacciona
fun observar(id: String) = intent {
    repo.mensajesFlow(id).collect { lista ->
        reduce { state.copy(mensajes = lista) }
    }
}
