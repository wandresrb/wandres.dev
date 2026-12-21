val zona = Geofence.Builder()
    .setRequestId("almacen-central")
    .setCircularRegion(latitud, longitud, 150f)
    .setExpirationDuration(TimeUnit.DAYS.toMillis(30))
    .setTransitionTypes(
        Geofence.GEOFENCE_TRANSITION_ENTER or Geofence.GEOFENCE_TRANSITION_DWELL
    )
    .setLoiteringDelay(TimeUnit.MINUTES.toMillis(2).toInt())
    .setNotificationResponsiveness(TimeUnit.MINUTES.toMillis(5).toInt())
    .build()
