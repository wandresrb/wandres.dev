private val _estado = MutableStateFlow(EstadoPantalla())
val estado: StateFlow<EstadoPantalla> = _estado.asStateFlow()

fun alEscribir(texto: String) {
    _estado.update { actual -> actual.copy(consulta = texto, error = null) }
}
