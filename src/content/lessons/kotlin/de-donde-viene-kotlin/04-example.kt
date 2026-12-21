import java.nio.file.Files
import java.nio.file.Path

fun leerLineas(ruta: String): List<String> =
    Files.readAllLines(Path.of(ruta))   // devuelve java.util.List, se usa tal cual
