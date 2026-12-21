override suspend fun doWork(): Result {
    val total = archivos.size
    archivos.forEachIndexed { indice, archivo ->
        if (isStopped) return Result.failure()
        comprimir(archivo)
        setProgress(workDataOf(PROGRESO to (indice + 1) * 100 / total))
    }
    return Result.success()
}
