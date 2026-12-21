pedido.also { p ->
    p.lineas.forEach { linea ->
        linea.precio = linea.precio * p.descuento
        p.historial.add(linea.id)
    }
}
