private val gestor = getSystemService(SensorManager::class.java)
private val acelerometro = gestor.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

override fun onResume() {
    super.onResume()
    gestor.registerListener(
        oyente,
        acelerometro,
        20_000,            // periodo deseado en microsegundos, unos 50 Hz
        5_000_000,         // latencia maxima de informe: agrupa hasta 5 segundos
    )
}

override fun onPause() {
    super.onPause()
    gestor.unregisterListener(oyente)
}
