fun observar(scope: CoroutineScope) {
    repo.tareas()
        .onEach { lista -> pintar(lista) }        // lo que harias en el collect
        .flowOn(Dispatchers.IO)                   // cambia el contexto aguas arriba
        .catch { e -> log("fallo el stream", e) } // captura lo de arriba, no lo de abajo
        .onCompletion { causa -> log("fin: $causa") }
        .launchIn(scope)                          // terminal que no suspende al llamante
}
