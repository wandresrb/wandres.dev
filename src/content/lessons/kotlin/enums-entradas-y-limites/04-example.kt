val estricta = Prioridad.valueOf(texto)                   // lanza si no existe
val tolerante = Prioridad.entries.find { it.name == texto } // devuelve null

fun parsear(texto: String): Prioridad =
    Prioridad.entries.find { it.name.equals(texto, ignoreCase = true) } ?: Prioridad.MEDIA
