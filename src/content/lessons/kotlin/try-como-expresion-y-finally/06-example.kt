val valor = try {
    parsear(fuente)
} catch (e: Exception) {
    when (e) {
        is NumberFormatException, is DateTimeParseException -> PorDefecto
        else -> throw e          // lo que no reconozco, no lo retengo
    }
}
