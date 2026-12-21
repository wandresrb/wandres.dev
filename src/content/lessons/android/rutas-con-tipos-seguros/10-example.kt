@Serializable
enum class Orden { RECIENTES, PRECIO, VALORACION }

@Serializable
data class Busqueda(
    val consulta: String,
    val orden: Orden = Orden.RECIENTES,
    val categoriaId: String? = null,
)
