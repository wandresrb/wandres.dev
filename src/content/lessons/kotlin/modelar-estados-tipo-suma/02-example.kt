// cuantos estados representa esto realmente
data class PantallaState(
    val cargando: Boolean,
    val datos: List<Articulo>?,
    val error: String?,
    val vacio: Boolean,
)
