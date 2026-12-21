// El tipo viene de una libreria y no se puede tocar
fun java.time.Instant.enZonaLocal(): java.time.LocalDateTime =
    java.time.LocalDateTime.ofInstant(this, java.time.ZoneId.systemDefault())

// Encadena con lo que ya existe, sin envoltorio ni conversion
val texto = instante.enZonaLocal().formatoCorto()
