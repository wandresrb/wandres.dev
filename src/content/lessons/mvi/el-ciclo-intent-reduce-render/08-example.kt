fun onIntent(intent: TareasIntent) {
    when (intent) {
        TareasIntent.Cargar -> {
            _state.update { reduce(it, intent) }        // pasa al modo de carga
            viewModelScope.launch {
                val items = repo.cargar()               // efecto: tarda y puede fallar
                onIntent(TareasIntent.Recibidas(items)) // el resultado reentra por el ciclo
            }
        }
        else -> _state.update { reduce(it, intent) }
    }
}
