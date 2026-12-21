val subirLote = OneTimeWorkRequestBuilder<SubirLoteWorker>()
    .setInputMerger(ArrayCreatingInputMerger::class)
    .build()

// dentro del trabajador hijo
val rutas = inputData.getStringArray("rutaComprimida") ?: emptyArray()
