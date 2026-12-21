// El estado continuo: siempre tiene un valor actual y se reemite
val uiState: StateFlow<UiState>
// El evento de una sola vez: se consume una vez y no se reemite
val efectos: SharedFlow<Efecto>   // navegar, mostrar aviso, vibrar
// Meter el aviso dentro de UiState es el bug clasico de Android:
// reaparece al rotar la pantalla porque el estado se re-proyecta.
