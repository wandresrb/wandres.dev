val detalle: StateFlow<Detalle> = idSeleccionado
    .flatMapLatest { repositorio.observar(it) }   // frío hasta aquí
    .stateIn(ambito, SharingStarted.WhileSubscribed(5_000), Detalle.Vacio)
