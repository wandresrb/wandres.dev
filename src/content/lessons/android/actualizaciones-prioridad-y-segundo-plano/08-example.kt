class SeguimientoService : Service() {

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        ServiceCompat.startForeground(
            this,
            ID_NOTIFICACION,
            construirNotificacion(),
            ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION,
        )
        cliente.requestLocationUpdates(peticion, callback, Looper.getMainLooper())
        return START_STICKY
    }

    override fun onDestroy() {
        cliente.removeLocationUpdates(callback)
        super.onDestroy()
    }
}
