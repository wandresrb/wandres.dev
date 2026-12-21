// Comprobar el estado sin pedir nada: legitimo y util para diagnosticar
val pm = getSystemService(PowerManager::class.java)
val exenta = pm.isIgnoringBatteryOptimizations(packageName)

// Trabajo urgente iniciado por el servidor: el canal correcto
// en lugar de la exencion es un mensaje de alta prioridad
val expedito = OneTimeWorkRequestBuilder<ProcesarMensajeWorker>()
    .setExpedited(OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST)
    .setInputData(datos)
    .build()
