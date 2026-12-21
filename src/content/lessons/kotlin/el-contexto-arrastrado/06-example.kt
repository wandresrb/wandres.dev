// El logger ocupa el unico hueco implicito que ofrece el lenguaje
fun Logger.procesar(pedido: Pedido): Respuesta {
    info("procesando")
    return Respuesta(pedido.total)
}

// Y ahora el pedido, que es el sujeto real, viaja como argumento
with(logger) { procesar(pedido) }
