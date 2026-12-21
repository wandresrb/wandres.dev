// Ilegible: un receptor implicito y un it compitiendo en el mismo bloque
pedido.apply {
    lineas.forEach {
        it.precio = it.precio * descuento   // descuento de quien
        historial.add(it.id)                // historial de quien
    }
}
