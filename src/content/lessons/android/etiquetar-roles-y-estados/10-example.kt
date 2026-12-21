Modifier.semantics {
    progressBarRangeInfo = ProgressBarRangeInfo(
        current = paginaActual.toFloat(),
        range = 1f..totalPaginas.toFloat(),
        steps = totalPaginas - 2,
    )
}
