fun fallar(msg: String): Nothing = throw IllegalStateException(msg)

val edad = leer() ?: fallar("falta la edad")   // edad es Int, no Int?
