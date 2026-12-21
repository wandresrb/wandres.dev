// trySend: el mundo que no puede suspender.
fun alRecibirDelSistema(evento: Evento) {
    val res = canal.trySend(evento)
    if (res.isFailure) contadorDeDescartes.incrementAndGet()
}
