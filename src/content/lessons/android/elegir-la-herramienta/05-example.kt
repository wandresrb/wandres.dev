// Trabajo largo que se promociona a primer plano por si mismo
class SubidaWorker(ctx: Context, params: WorkerParameters) :
    CoroutineWorker(ctx, params) {

    override suspend fun getForegroundInfo() = ForegroundInfo(
        ID_AVISO,
        construirNotificacion(progreso = 0),
        ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC,
    )

    override suspend fun doWork(): Result {
        setForeground(getForegroundInfo())
        return try {
            repositorio.subir(inputData.getString("uri")!!) { hecho ->
                setProgress(workDataOf("progreso" to hecho))
            }
            Result.success()
        } catch (e: IOException) {
            Result.retry()
        }
    }
}
