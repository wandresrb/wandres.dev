// Esto NO es un StateFlow: es un Flow frío que se recalcula por recolector.
val nombreVisible: Flow<String> = usuario.map { it.nombre.uppercase() }

// Esto sí, y además vuelve a conflar por igualdad tras la transformación.
val nombreEstado: StateFlow<String> = usuario
    .map { it.nombre.uppercase() }
    .stateIn(ambito, SharingStarted.WhileSubscribed(5_000), "")
