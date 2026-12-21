private val politicaFlujo = object : MeasurePolicy {

    override fun MeasureScope.measure(
        medibles: List<Measurable>,
        constraints: Constraints,
    ): MeasureResult = TODO("la politica de la leccion anterior")

    // Lo mas estrecho sin romper nada: el hijo mas ancho en su minimo.
    override fun IntrinsicMeasureScope.minIntrinsicWidth(
        medibles: List<IntrinsicMeasurable>,
        alturaDisponible: Int,
    ): Int = medibles.maxOfOrNull { it.minIntrinsicWidth(alturaDisponible) } ?: 0

    // Saturacion: todo en una sola fila.
    override fun IntrinsicMeasureScope.maxIntrinsicWidth(
        medibles: List<IntrinsicMeasurable>,
        alturaDisponible: Int,
    ): Int = medibles.sumOf { it.maxIntrinsicWidth(alturaDisponible) }
}
