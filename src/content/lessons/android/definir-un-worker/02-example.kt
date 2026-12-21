class SubirFotoWorker(
    context: Context,
    params: WorkerParameters,
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        val uri = inputData.getString(CLAVE_URI) ?: return Result.failure()

        return try {
            val remota = api.subir(uri.toUri())
            Result.success(workDataOf(CLAVE_URL to remota.url))
        } catch (e: IOException) {
            Result.retry()
        } catch (e: HttpException) {
            if (e.code() in 500..599) Result.retry() else Result.failure()
        }
    }

    companion object {
        const val CLAVE_URI = "uri"
        const val CLAVE_URL = "url"
    }
}
