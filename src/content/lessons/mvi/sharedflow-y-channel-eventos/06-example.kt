private val _eventos = Channel<UiEvent>(Channel.BUFFERED)
val eventos: Flow<UiEvent> = _eventos.receiveAsFlow()   // un solo consumidor

fun entrar(usuario: String, clave: String) = viewModelScope.launch {
    _state.update { it.copy(cargando = true) }
    val ok = repo.login(usuario, clave)
    _state.update { it.copy(cargando = false) }
    if (ok) _eventos.send(UiEvent.NavegarAHome)   // se guarda hasta que lo recojan
    else _eventos.send(UiEvent.Aviso("credenciales invalidas"))
}
