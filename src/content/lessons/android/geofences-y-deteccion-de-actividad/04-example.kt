val peticion = GeofencingRequest.Builder()
    .setInitialTrigger(GeofencingRequest.INITIAL_TRIGGER_DWELL)
    .addGeofences(zonas)
    .build()

geofencingClient.addGeofences(peticion, pendingIntent)
    .addOnFailureListener { error -> registrarFallo(error) }
