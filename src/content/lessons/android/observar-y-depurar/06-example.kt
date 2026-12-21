val estado by viewModel.estadoSincronizacion.collectAsStateWithLifecycle()

when (estado) {
    WorkInfo.State.RUNNING -> IndicadorDeProgreso()
    WorkInfo.State.FAILED -> MensajeDeError()
    else -> Unit
}
