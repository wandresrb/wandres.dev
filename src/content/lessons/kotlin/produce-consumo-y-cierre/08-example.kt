canal.consumeEach { procesar(it) }        // cancela el canal al salir

val primero = canal.consume { receive() } // consume uno y cancela el resto
