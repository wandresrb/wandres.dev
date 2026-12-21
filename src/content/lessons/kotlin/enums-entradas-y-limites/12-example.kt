// el enum empieza a mentir: dos de los tres campos sobran siempre
enum class Resultado(
    val datos: String? = null,
    val codigoError: Int? = null,
    val reintentos: Int? = null,
) {
    EXITO, FALLO, REINTENTANDO
}
