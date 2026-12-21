// La mitigacion habitual: combinar los flujos en uno solo.
val ui: StateFlow<BusquedaUi> = combine(cargando, resultados, error) { c, r, e ->
    BusquedaUi(c, r, e)   // el estado unico, reconstruido a mano y a destiempo
}.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), BusquedaUi())
