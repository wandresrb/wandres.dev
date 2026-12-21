// Diferible con condiciones y reintento: el caso mayoritario
val sync = PeriodicWorkRequestBuilder<SincronizarWorker>(12, TimeUnit.HOURS)
    .setConstraints(
        Constraints.Builder()
            .setRequiredNetworkType(NetworkType.UNMETERED)
            .setRequiresCharging(true)
            .build(),
    )
    .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.MINUTES)
    .build()

WorkManager.getInstance(contexto)
    .enqueueUniquePeriodicWork("sync", ExistingPeriodicWorkPolicy.UPDATE, sync)

// Urgente originado por el servidor: el push detona, el worker ejecuta
class MensajeriaService : FirebaseMessagingService() {
    override fun onMessageReceived(mensaje: RemoteMessage) {
        WorkManager.getInstance(this).enqueue(
            OneTimeWorkRequestBuilder<ProcesarWorker>()
                .setExpedited(OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST)
                .setInputData(workDataOf("id" to mensaje.data["id"]))
                .build(),
        )
    }
}
