// común: solo suspende, no decide dónde se ejecuta
suspend fun sincronizar(repo: Repositorio) = withContext(dispatcherDeIO) {
    repo.descargar()
}

// declarado en común, resuelto por objetivo
expect val dispatcherDeIO: CoroutineDispatcher
