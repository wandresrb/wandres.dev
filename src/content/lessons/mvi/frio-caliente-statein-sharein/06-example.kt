// Mal: el getter construye un StateFlow nuevo en cada acceso
val state: StateFlow<TareasState>
    get() = repo.tareas().map(::aEstado).stateIn(viewModelScope, Eagerly, inicial)

// Bien: una sola propiedad inicializada una vez, con una sola ejecucion detras
val state: StateFlow<TareasState> =
    repo.tareas().map(::aEstado).stateIn(viewModelScope, WhileSubscribed(5_000), inicial)
