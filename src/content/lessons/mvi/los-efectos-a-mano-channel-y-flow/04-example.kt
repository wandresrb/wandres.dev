private fun borrar(id: String) = viewModelScope.launch {
    repo.borrar(id)
    _efectos.send(CarritoEfecto.ConfirmarBorrado)
}

private fun avisarSinSuspender(efecto: CarritoEfecto) {
    val resultado = _efectos.trySend(efecto)
    if (resultado.isFailure) log.warn("efecto descartado: $efecto")
}
