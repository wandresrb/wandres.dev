LaunchedEffect(mostrarExito) {
    if (!mostrarExito) return@LaunchedEffect
    coroutineScope {
        // En paralelo: la marca crece mientras el fondo se aclara
        launch { marca.animateTo(1f, spring(dampingRatio = 0.55f)) }
        launch { fondo.animateTo(1f, tween(220)) }
    }
    // Solo cuando ambas terminan: la secuencia continua
    delay(600)
    marca.animateTo(0f, tween(180))
    alTerminar()
}
