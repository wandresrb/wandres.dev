// No coopera: sigue hasta el final aunque lo cancelen
launch(Dispatchers.Default) {
    var i = 0
    while (i < 1_000_000) { procesar(i); i++ }
}

// Coopera de tres formas distintas
launch(Dispatchers.Default) {
    var i = 0
    while (isActive && i < 1_000_000) {   // 1. decide sin lanzar
        procesar(i); i++
        if (i % 1000 == 0) ensureActive()  // 2. aborta lanzando si toca
    }
    yield()                                 // 3. cede el turno y comprueba
}
