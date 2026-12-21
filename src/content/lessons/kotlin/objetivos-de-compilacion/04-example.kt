// en el conjunto de fuentes común
expect fun identificadorDeDispositivo(): String

// en el conjunto de fuentes de JVM
actual fun identificadorDeDispositivo(): String =
    System.getProperty("os.name") ?: "desconocido"
