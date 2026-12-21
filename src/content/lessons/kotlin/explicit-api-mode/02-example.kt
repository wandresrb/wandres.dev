// Todo lo siguiente forma parte de la API publica del artefacto
fun normalizar(entrada: String) = entrada.trim().lowercase()

val etiquetas = mutableListOf("alfa", "beta")

class Motor {
    val estadoInterno = mutableMapOf<String, Int>()
    fun arrancar() = Estado.ACTIVO
}
