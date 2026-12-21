val estado: StateFlow<List<Nota>> = dao.observarActivas()
    .distinctUntilChanged()          // corta emisiones con contenido idéntico
    .flowOn(Dispatchers.Default)     // el mapeo pesado, fuera del hilo principal
    .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
