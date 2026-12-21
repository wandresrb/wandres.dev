fun describir(sensor: Sensor?): String = when (sensor) {
    null -> "no disponible en este dispositivo"
    else -> buildString {
        append("rango ").append(sensor.maximumRange)
        append(", resolucion ").append(sensor.resolution)
        append(", consumo ").append(sensor.power).append(" mA")
        append(", fifo ").append(sensor.fifoMaxEventCount)
        append(", periodo minimo ").append(sensor.minDelay).append(" us")
    }
}
