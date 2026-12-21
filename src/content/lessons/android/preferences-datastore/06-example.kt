val tema: Flow<Tema> = context.ajustes.data
    .map { prefs -> Tema.desde(prefs[Claves.TEMA] ?: Tema.SISTEMA.nombre) }
    .distinctUntilChanged()
