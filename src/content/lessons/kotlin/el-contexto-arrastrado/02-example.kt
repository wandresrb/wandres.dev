// El servicio solo se usa en la ultima linea de la ultima funcion
fun manejarPeticion(id: String, log: Logger, fmt: Formateador): Respuesta =
    procesar(cargar(id, log), log, fmt)

fun cargar(id: String, log: Logger): Pedido {
    log.debug("cargando $id")
    return repositorio.buscar(id)
}

fun procesar(pedido: Pedido, log: Logger, fmt: Formateador): Respuesta {
    log.info("procesando ${pedido.id}")
    return Respuesta(fmt.moneda(pedido.total))
}
