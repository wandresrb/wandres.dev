// Modelo antiguo: el proceso controla el cuando y se lleva el trabajo al morir
startService(Intent(this, SincronizacionService::class.java))

// Modelo actual: se declara un contrato que custodia el sistema
val trabajo = PeriodicWorkRequestBuilder<SincronizarWorker>(6, TimeUnit.HOURS)
    .setConstraints(
        Constraints.Builder()
            .setRequiredNetworkType(NetworkType.UNMETERED)
            .setRequiresBatteryNotLow(true)
            .build(),
    )
    .build()

WorkManager.getInstance(contexto)
    .enqueueUniquePeriodicWork("sync", ExistingPeriodicWorkPolicy.KEEP, trabajo)
