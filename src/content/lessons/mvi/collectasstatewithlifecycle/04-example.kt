val estadoUi: StateFlow<UiState> = repo.observarItems()
    .map { items -> UiState(items = items, cargando = false) }
    .stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = UiState(cargando = true),
    )
