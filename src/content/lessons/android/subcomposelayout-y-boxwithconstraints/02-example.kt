// Medir la cabecera primero y componer el cuerpo sabiendo cuanto queda
SubcomposeLayout(modifier) { constraints ->
    val cabecera = subcompose("cabecera") { Cabecera() }
        .map { it.measure(constraints) }
    val altoCabecera = cabecera.maxOfOrNull { it.height } ?: 0

    val restante = constraints.copy(
        minHeight = 0,
        maxHeight = (constraints.maxHeight - altoCabecera).coerceAtLeast(0),
    )
    val cuerpo = subcompose("cuerpo") { Cuerpo(altoDisponible = restante.maxHeight) }
        .map { it.measure(restante) }

    layout(constraints.maxWidth, constraints.maxHeight) {
        cabecera.forEach { it.placeRelative(0, 0) }
        cuerpo.forEach { it.placeRelative(0, altoCabecera) }
    }
}
