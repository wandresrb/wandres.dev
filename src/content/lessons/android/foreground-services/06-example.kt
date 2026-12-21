override fun onStartCommand(intent: Intent?, flags: Int, id: Int): Int {
    if (intent?.action == "PARAR") {
        scope.coroutineContext.cancelChildren()
        stopSelf()
        return START_NOT_STICKY
    }
    scope.launch {
        try {
            subir(intent?.getStringExtra("uri"))
        } finally {
            ServiceCompat.stopForeground(this@SubidaService, ServiceCompat.STOP_FOREGROUND_REMOVE)
            stopSelf()
        }
    }
    return START_REDELIVER_INTENT
}
