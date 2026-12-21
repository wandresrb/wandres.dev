suspend fun confirmarPedido(id: String) {
    baseDatos.withTransaction {
        pedidoDao.marcarPendiente(id)
        salidaDao.encolar(Operacion(tipo = CONFIRMAR, entidadId = id, intentos = 0))
    }
    workManager.enqueueUniqueWork(
        "sincronizar-salida",
        ExistingWorkPolicy.KEEP,
        OneTimeWorkRequestBuilder<SalidaWorker>()
            .setConstraints(Constraints(requiredNetworkType = NetworkType.CONNECTED))
            .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
            .build(),
    )
}
