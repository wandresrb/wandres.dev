private val gravedad = FloatArray(3)
private val lineal = FloatArray(3)
private const val ALFA = 0.85f

override fun onSensorChanged(evento: SensorEvent) {
    for (i in 0..2) {
        gravedad[i] = ALFA * gravedad[i] + (1 - ALFA) * evento.values[i]
        lineal[i] = evento.values[i] - gravedad[i]
    }
    val magnitud = sqrt(lineal[0].pow(2) + lineal[1].pow(2) + lineal[2].pow(2))
    procesar(magnitud, evento.timestamp)
}
