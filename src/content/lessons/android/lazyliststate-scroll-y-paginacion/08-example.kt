LaunchedEffect(estado) {
    snapshotFlow {
        val ultimo = estado.layoutInfo.visibleItemsInfo.lastOrNull()?.index ?: 0
        val total = estado.layoutInfo.totalItemsCount
        total > 0 && ultimo >= total - UMBRAL
    }
        .distinctUntilChanged()
        .filter { cerca -> cerca }
        .collect { viewModel.cargarSiguientePagina() }
}
