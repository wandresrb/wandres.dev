@Composable
fun PantallaPerfil(estado: EstadoPantalla, alEvento: (Evento) -> Unit) {
    when (estado) {
        EstadoPantalla.Inicial -> Marcador()
        EstadoPantalla.Cargando -> Indicador()
        is EstadoPantalla.Contenido -> Ficha(estado.perfil, estado.refrescando)
        is EstadoPantalla.Vacio -> Aviso(estado.motivo)
        is EstadoPantalla.Fallo -> Reintento(estado.intentos) { alEvento(Evento.Reintentar) }
    }
}
