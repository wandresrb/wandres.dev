private val callback = object : LocationCallback() {
    override fun onLocationResult(resultado: LocationResult) {
        resultado.locations
            .filter { it.hasAccuracy() && it.accuracy < 50f }
            .forEach { procesar(it) }
    }

    override fun onLocationAvailability(disponibilidad: LocationAvailability) {
        if (!disponibilidad.isLocationAvailable) mostrarSinSenal()
    }
}

override fun onStart() {
    super.onStart()
    cliente.requestLocationUpdates(peticion, callback, Looper.getMainLooper())
}

override fun onStop() {
    super.onStop()
    cliente.removeLocationUpdates(callback)
}
