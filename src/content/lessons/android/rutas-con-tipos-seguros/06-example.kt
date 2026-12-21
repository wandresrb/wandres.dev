@Serializable
object Catalogo

@Serializable
data class Detalle(val productoId: String, val origen: String = "catalogo")

@Serializable
data class Resultados(val consulta: String, val pagina: Int = 1)
