class ZonasReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val evento = GeofencingEvent.fromIntent(intent) ?: return
        if (evento.hasError()) return registrarError(evento.errorCode)

        val ids = evento.triggeringGeofences.orEmpty().map { it.requestId }
        when (evento.geofenceTransition) {
            Geofence.GEOFENCE_TRANSITION_DWELL -> confirmarLlegada(ids)
            Geofence.GEOFENCE_TRANSITION_EXIT -> confirmarSalida(ids)
        }
    }
}
