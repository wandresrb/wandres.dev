// El bloque de colocacion es una lambda diferida:
// se ejecuta en la fase de placement, no durante la medida.
Layout(content = contenido) { measurables, constraints ->
    val placeables = measurables.map { it.measure(constraints) }
    val ancho = placeables.maxOf { it.width }
    val alto = placeables.sumOf { it.height }

    layout(ancho, alto) {        // aqui todavia no se ha colocado nada
        var y = 0
        placeables.forEach { p ->
            p.placeRelative(x = 0, y = y)   // esto corre en la fase siguiente
            y += p.height
        }
    }
}
