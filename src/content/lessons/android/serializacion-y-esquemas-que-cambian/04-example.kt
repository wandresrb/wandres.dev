@Serializable
data class ProductoDto(
    val id: String,
    val nombre: String,
    val descripcion: String? = null,        // ausente o nulo, ambos valen
    val etiquetas: List<String> = emptyList(),  // ausente, lista vacia
    val descuento: Int = 0,                  // ausente o nulo con coercion
)

val analizador = Json {
    ignoreUnknownKeys = true
    coerceInputValues = true
    explicitNulls = false
}
