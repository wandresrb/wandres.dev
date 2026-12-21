data class Escala(val minimo: Float, val maximo: Float, val desde: Float, val hasta: Float) {
    fun mapear(valor: Float): Float {
        val t = (valor - minimo) / (maximo - minimo)
        return desde + t * (hasta - desde)
    }
}

val ejeY = Escala(minimo = 0f, maximo = maxDato, desde = size.height - margenAbajo, hasta = margenArriba)
val ejeX = Escala(minimo = 0f, maximo = (datos.size - 1).toFloat(), desde = margenIzq, hasta = size.width)
