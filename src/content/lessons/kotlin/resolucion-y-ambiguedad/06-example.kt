fun registrar(evento: Evento) = almacen.guardar(evento)

context(log: Logger)
fun registrar(evento: Evento) {
    log.info("registrando ${evento.id}")
    almacen.guardar(evento)
}

context(log: Logger)
fun flujo(evento: Evento) {
    registrar(evento)     // cual de las dos se llama
}
