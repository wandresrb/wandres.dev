class TareasViewModel(repo: TareasRepo) : ViewModel() {
    // repo.tareas() es frio: sin stateIn, cada coleccionista lo ejecuta entero
    val state: StateFlow<TareasState> = repo.tareas()
        .map { lista -> TareasState(tareas = lista, cargando = false) }
        .stateIn(
            scope = viewModelScope,                                // quien lo mantiene vivo
            started = SharingStarted.WhileSubscribed(5_000),       // cuando produce
            initialValue = TareasState(cargando = true),           // que se ve mientras tanto
        )
}
