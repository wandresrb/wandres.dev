private val _efectos = Channel<CarritoEfecto>(capacity = Channel.BUFFERED)
val efectos: Flow<CarritoEfecto> = _efectos.receiveAsFlow()

fun borrarLinea(id: String) = viewModelScope.launch {
    repo.borrar(id)
    _efectos.send(CarritoEfecto.ConfirmarBorrado)
}
