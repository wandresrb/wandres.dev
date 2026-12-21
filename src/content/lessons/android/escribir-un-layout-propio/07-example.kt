// Desplazar un hijo por su linea base sin envolverlo en un contenedor
fun Modifier.primeraLineaArriba(desde: Dp) = layout { medible, constraints ->
    val p = medible.measure(constraints)
    val hueco = desde.roundToPx() - p[FirstBaseline]
    layout(p.width, p.height + hueco) { p.placeRelative(0, hueco) }
}
