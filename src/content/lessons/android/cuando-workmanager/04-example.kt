val subida = OneTimeWorkRequestBuilder<SubirFotoWorker>()
    .setInputData(workDataOf("uri" to uri.toString()))
    .build()

WorkManager.getInstance(context).enqueue(subida)
// al retornar esta linea, el trabajo ya sobrevive a la muerte del proceso
