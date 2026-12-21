fun pasoLegible(rango: Float, divisiones: Int): Float {
    val bruto = rango / divisiones
    val potencia = 10f.pow(floor(log10(bruto.toDouble())).toFloat())
    val normalizado = bruto / potencia
    val bonito = when {
        normalizado <= 1f -> 1f
        normalizado <= 2f -> 2f
        normalizado <= 5f -> 5f
        else -> 10f
    }
    return bonito * potencia
}
