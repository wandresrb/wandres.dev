@Composable
fun Medidor(valor: Float, modifier: Modifier = Modifier) {
    Canvas(
        modifier = modifier.semantics {
            progressBarRangeInfo = ProgressBarRangeInfo(valor, 0f..1f)
            stateDescription = "Nivel al ${(valor * 100).toInt()} por ciento"
        },
    ) { dibujarArco(valor) }
}
