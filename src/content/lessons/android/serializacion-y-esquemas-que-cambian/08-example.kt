@Serializable
sealed interface Bloque {
    @Serializable @SerialName("texto")
    data class Texto(val contenido: String) : Bloque

    @Serializable @SerialName("imagen")
    data class Imagen(val url: String, val alto: Int = 0) : Bloque

    // Absorbe cualquier discriminador futuro sin romper la pantalla.
    @Serializable @SerialName("desconocido")
    data object Desconocido : Bloque
}
