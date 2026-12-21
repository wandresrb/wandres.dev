@Composable
fun Flujo(
    modifier: Modifier = Modifier,
    espacioH: Dp = 8.dp,
    espacioV: Dp = 8.dp,
    content: @Composable () -> Unit,
) {
    Layout(content = content, modifier = modifier) { medibles, constraints ->
        val huecoH = espacioH.roundToPx()
        val huecoV = espacioV.roundToPx()
        val techo = constraints.maxWidth
        // Los hijos eligen su tamano natural: minimos a cero.
        val sueltos = constraints.copy(minWidth = 0, minHeight = 0)

        val filas = mutableListOf<MutableList<Placeable>>()
        var actual = mutableListOf<Placeable>()
        var anchoActual = 0

        medibles.forEach { medible ->
            val p = medible.measure(sueltos)          // una sola vez, aqui
            val extra = if (actual.isEmpty()) 0 else huecoH
            if (actual.isNotEmpty() && anchoActual + extra + p.width > techo) {
                filas += actual; actual = mutableListOf(); anchoActual = 0
            }
            if (actual.isNotEmpty()) anchoActual += huecoH
            actual += p
            anchoActual += p.width
        }
        if (actual.isNotEmpty()) filas += actual

        val altoFila = filas.map { fila -> fila.maxOf { it.height } }
        val ancho = constraints.constrainWidth(
            filas.maxOfOrNull { f -> f.sumOf { it.width } + huecoH * (f.size - 1) } ?: 0
        )
        val alto = constraints.constrainHeight(
            altoFila.sum() + huecoV * (filas.size - 1).coerceAtLeast(0)
        )

        layout(ancho, alto) {
            var y = 0
            filas.forEachIndexed { i, fila ->
                var x = 0
                fila.forEach { p ->
                    p.placeRelative(x, y + (altoFila[i] - p.height) / 2)
                    x += p.width + huecoH
                }
                y += altoFila[i] + huecoV
            }
        }
    }
}
