// Muere con el proceso: valido solo mientras la pantalla exista
viewModelScope.launch { repo.sincronizar() }

// Sobrevive al proceso: la promesa la custodia el sistema
WorkManager.getInstance(contexto).enqueueUniqueWork(
    "sincronizacion",
    ExistingWorkPolicy.KEEP,
    OneTimeWorkRequestBuilder<SincronizarWorker>().build(),
)
