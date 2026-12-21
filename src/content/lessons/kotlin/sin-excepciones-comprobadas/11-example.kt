import java.io.File
import java.io.IOException

@Throws(IOException::class)
fun leerConfiguracion(ruta: String): String = File(ruta).readText()
