// commonMain: este texto se compilará una vez por objetivo
fun normalizar(nombre: String): String =
    nombre.trim().lowercase().replace(Regex("\\s+"), " ")
