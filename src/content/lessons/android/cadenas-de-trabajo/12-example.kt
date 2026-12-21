WorkManager.getInstance(context).enqueueUniqueWork(
    uniqueWorkName = "sincronizacion",
    existingWorkPolicy = ExistingWorkPolicy.KEEP,
    request = sincronizar,
)
