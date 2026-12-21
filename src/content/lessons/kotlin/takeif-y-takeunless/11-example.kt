val lineas = fichero.bufferedReader().use { it.readLines() }

val puerto = runCatching { propiedades.getValue("puerto").toInt() }
    .getOrElse { 8080 }
