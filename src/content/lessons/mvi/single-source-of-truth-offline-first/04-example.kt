data class CatalogoState(
    val productos: List<Producto> = emptyList(),
    val sincronizando: Boolean = false,
    val fallo: FalloDeDatos? = null,
)
