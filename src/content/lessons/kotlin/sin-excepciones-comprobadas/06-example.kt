import java.io.File

// El método Java subyacente declara IOException. Aquí no hace falta nada.
fun cargar(ruta: String): String = File(ruta).readText()
