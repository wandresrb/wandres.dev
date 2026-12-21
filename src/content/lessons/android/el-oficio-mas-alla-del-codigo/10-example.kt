// Un solo trabajo periodico amplio en vez de cuatro estrechos y frecuentes.
val sincronizacion = PeriodicWorkRequestBuilder<SincronizarWorker>(6, TimeUnit.HOURS)
    .setConstraints(
        Constraints(
            requiredNetworkType = NetworkType.UNMETERED,  // respeta la conexion medida
            requiresBatteryNotLow = true,                 // no compite con el usuario
            requiresDeviceIdle = false,
        )
    )
    .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 15, TimeUnit.MINUTES)
    .build()
