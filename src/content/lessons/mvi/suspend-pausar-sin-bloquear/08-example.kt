// Secuencial: 300 ms + 400 ms = 700 ms
suspend fun perfilCompleto(id: String): Vista {
    val datos = repo.perfil(id)     // 300 ms
    val posts = repo.posts(id)      // 400 ms, empieza cuando termina el anterior
    return Vista(datos, posts)
}

// Concurrente: async lanza, await espera. Total 400 ms
suspend fun perfilRapido(id: String): Vista = coroutineScope {
    val datos = async { repo.perfil(id) }
    val posts = async { repo.posts(id) }
    Vista(datos.await(), posts.await())
}
