@Composable
fun CajaMedida(modifier: Modifier = Modifier, contenido: @Composable () -> Unit) {
    Layout(content = contenido, modifier = modifier) { medibles, restricciones ->
        // 1. medir cada hijo dentro de las restricciones recibidas
        val colocables = medibles.map { it.measure(restricciones) }

        val ancho = colocables.maxOfOrNull { it.width } ?: 0
        val alto = colocables.sumOf { it.height }

        // 2. declarar el tamano propio y colocar a los hijos
        layout(ancho, alto) {
            var y = 0
            colocables.forEach { colocable ->
                colocable.placeRelative(x = 0, y = y)
                y += colocable.height
            }
        }
    }
}
