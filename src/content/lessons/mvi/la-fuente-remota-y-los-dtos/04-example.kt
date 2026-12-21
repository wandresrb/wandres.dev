@Serializable
internal data class ProductoDto(
    val id: String? = null,
    val nombre: String? = null,
    @SerialName("precio_centimos") val precioCentimos: Long? = null,
    val categoria: String? = null,
)
