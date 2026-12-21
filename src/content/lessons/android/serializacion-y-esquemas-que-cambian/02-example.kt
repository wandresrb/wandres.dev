// kotlinx.serialization: el esquema se resuelve al compilar
@Serializable
data class UsuarioDto(
    val id: String,
    @SerialName("display_name") val nombre: String,
    val verificado: Boolean = false,
)

// Moshi con generacion: adaptador producido por el procesador
@JsonClass(generateAdapter = true)
data class UsuarioMoshi(
    val id: String,
    @Json(name = "display_name") val nombre: String,
    val verificado: Boolean = false,
)
