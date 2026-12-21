val ajustes = LocationSettingsRequest.Builder()
    .addLocationRequest(peticion)
    .setAlwaysShow(true)
    .build()

LocationServices.getSettingsClient(context)
    .checkLocationSettings(ajustes)
    .addOnFailureListener { error ->
        if (error is ResolvableApiException) {
            lanzadorAjustes.launch(IntentSenderRequest.Builder(error.resolution).build())
        }
    }
