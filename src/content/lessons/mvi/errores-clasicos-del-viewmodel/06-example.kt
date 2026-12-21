// Mal: cualquiera puede escribir
val estado = MutableStateFlow(PerfilState())

// Bien: la escritura es privada, la lectura es publica y de solo lectura
private val _estado = MutableStateFlow(PerfilState())
val estado: StateFlow<PerfilState> = _estado.asStateFlow()
