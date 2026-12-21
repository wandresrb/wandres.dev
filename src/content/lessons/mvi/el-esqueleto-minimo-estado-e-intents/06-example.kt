private fun reduce(estado: CarritoState, intent: CarritoIntent): CarritoState =
    when (intent) {
        is CarritoIntent.CambiarCantidad ->
            estado.copy(lineas = estado.lineas.map {
                if (it.id == intent.id) it.copy(cantidad = intent.cantidad) else it
            })
        else -> estado
    }

private fun cargar() = viewModelScope.launch {
    _estado.update { it.copy(cargando = true) }
    val lineas = repo.lineas()
    _estado.update { it.copy(cargando = false, lineas = lineas) }
}
