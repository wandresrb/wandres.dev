class RefrescoWorker(ctx: Context, params: WorkerParameters) :
    CoroutineWorker(ctx, params) {

    override suspend fun doWork(): Result {
        val datos = repositorio.sincronizar()
        val manager = GlanceAppWidgetManager(applicationContext)
        manager.getGlanceIds(TiempoWidget::class.java).forEach { id ->
            updateAppWidgetState(applicationContext, id) { it[Claves.grados] = datos.grados }
        }
        TiempoWidget().updateAll(applicationContext)
        return Result.success()
    }
}
