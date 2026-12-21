class PerfilViewModel(private val repo: Repositorio) : ViewModel() {
    private val _estado = MutableStateFlow<EstadoPantalla>(EstadoPantalla.Inicial)
    val estado: StateFlow<EstadoPantalla> = _estado.asStateFlow()

    fun enviar(evento: Evento) {
        val anterior = _estado.value
        val siguiente = reducir(anterior, evento)
        if (siguiente != anterior) _estado.value = siguiente
        ejecutarEfecto(anterior, siguiente, evento)
    }
}

fun reducir(estado: EstadoPantalla, evento: Evento): EstadoPantalla = when (estado) {
    EstadoPantalla.Inicial, is EstadoPantalla.Vacio -> when (evento) {
        is Evento.Abrir -> EstadoPantalla.Cargando
        else -> estado
    }
    EstadoPantalla.Cargando -> when (evento) {
        is Evento.Llegaron -> EstadoPantalla.Contenido(evento.perfil, refrescando = false)
        is Evento.Rompio -> EstadoPantalla.Fallo(evento.causa, intentos = 1)
        else -> estado
    }
    is EstadoPantalla.Contenido -> when (evento) {
        is Evento.Refrescar -> estado.copy(refrescando = true)
        is Evento.Llegaron -> EstadoPantalla.Contenido(evento.perfil, refrescando = false)
        else -> estado
    }
    is EstadoPantalla.Fallo -> when (evento) {
        is Evento.Reintentar -> if (estado.intentos < 3) EstadoPantalla.Cargando else estado
        else -> estado
    }
}
