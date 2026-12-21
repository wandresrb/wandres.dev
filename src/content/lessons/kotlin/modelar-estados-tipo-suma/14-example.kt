sealed interface Evento {
    data object Recargar : Evento
    data class Recibido(val datos: List<Articulo>) : Evento
    data class Roto(val causa: Throwable) : Evento
}

fun transicion(actual: PantallaState, evento: Evento): PantallaState =
    when (evento) {
        Recargar -> Cargando
        is Recibido -> if (evento.datos.isEmpty()) Vacio else Contenido(evento.datos)
        is Roto -> Fallo(evento.causa, reintentable = actual is Contenido)
    }
