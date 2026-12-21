data class EstadoPantalla(
    val contenido: List<Producto>? = null,
    val cargando: Boolean = false,
    val refrescando: Boolean = false,
    val errorBloqueante: ErrorRed? = null,   // no hay nada que mostrar
    val avisoTransitorio: ErrorRed? = null,  // hay contenido, fallo el refresco
    val instanteDeLosDatos: Instant? = null,
)

val hayQueOcuparLaPantalla = contenido == null
