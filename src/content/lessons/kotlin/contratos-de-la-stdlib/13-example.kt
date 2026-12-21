fun etiquetar(t: String?): String {
    if (t.isNullOrBlank()) return "vacio"
    return t.trim()                 // estrechado por el contrato, sin comparar a mano
}

fun abrir(ruta: String): Contenido {
    val leido: String
    java.io.File(ruta).bufferedReader().use { leido = it.readText() }
    return Contenido(leido)         // valido: use declara invocacion en el sitio
}
