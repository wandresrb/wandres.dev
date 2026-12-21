// Fragil: leer, copiar y escribir son tres pasos, y otra corrutina cabe en medio
_state.value = _state.value.copy(cargando = true)

// Correcto: comparacion e intercambio atomicos, reintenta si alguien se adelanto
_state.update { actual -> actual.copy(cargando = true) }

fun cargar() = viewModelScope.launch {
    _state.update { it.copy(cargando = true, error = null) }
    val resultado = runCatching { repo.tareas() }
    _state.update { actual ->
        resultado.fold(
            onSuccess = { lista -> actual.copy(cargando = false, tareas = lista) },
            onFailure = { e -> actual.copy(cargando = false, error = e.message) },
        )
    }
}
