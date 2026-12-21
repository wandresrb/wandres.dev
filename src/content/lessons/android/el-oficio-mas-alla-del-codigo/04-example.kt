// Actualizacion optimista: el estado cambia al instante y se reconcilia despues.
fun alternarFavorito(id: String) = viewModelScope.launch {
    val anterior = _estado.value
    _estado.update { it.conFavorito(id, activo = true) }   // 0 ms percibidos
    repositorio.marcarFavorito(id).onFailure {
        _estado.value = anterior
        _mensajes.emit(Mensaje.NoSePudoGuardar)             // reversion visible y honesta
    }
}
