val nombresVisibles: Flow<String> = repo.usuarios()   // Flow<Usuario>
    .filter { usuario -> usuario.visible }            // descarta antes de trabajar
    .map { usuario -> usuario.nombre.uppercase() }    // transforma lo que queda
    .distinctUntilChanged()                           // no repite el ultimo valor
    .onEach { nombre -> log("emitiendo $nombre") }    // efecto lateral de paso
