class SubidaService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, id: Int): Int {
        val parar = PendingIntent.getService(
            this, 0,
            Intent(this, SubidaService::class.java).setAction("PARAR"),
            PendingIntent.FLAG_IMMUTABLE,
        )
        val aviso = NotificationCompat.Builder(this, CANAL)
            .setSmallIcon(R.drawable.ic_subida)
            .setContentTitle("Subiendo tus fotos")
            .setContentText("3 de 12")
            .setOngoing(true)
            .addAction(R.drawable.ic_stop, "Detener", parar)
            .build()

        ServiceCompat.startForeground(
            this, ID_AVISO, aviso,
            ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC,
        )
        return START_NOT_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
