// Paso 4: los metodos publicos se conservan un tiempo y delegan en la unica entrada.
fun onIntent(intent: BusquedaIntent) = _state.update { reduce(it, intent) }

@Deprecated("Usa onIntent", ReplaceWith("onIntent(BusquedaIntent.Buscar)"))
fun onBuscar() = onIntent(BusquedaIntent.Buscar)
