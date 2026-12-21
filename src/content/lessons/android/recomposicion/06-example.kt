@Immutable
data class Articulo(
    val id: Long,
    val titulo: String,
    val etiquetas: List<String>,   // se promete que nadie la mutara
)
