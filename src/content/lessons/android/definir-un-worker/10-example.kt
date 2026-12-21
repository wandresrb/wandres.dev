for (archivo in archivos) {
    if (isStopped) return Result.failure()
    comprimir(archivo)
    setProgress(workDataOf("hechos" to hechos++))
}
