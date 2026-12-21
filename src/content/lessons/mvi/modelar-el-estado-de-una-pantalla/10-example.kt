data class BusquedaState(
    val consulta: String = "",              // ortogonal: persiste entre situaciones
    val refrescando: Boolean = false,       // ortogonal: se dibuja sobre el contenido
    val resultados: Resultados = Resultados.Inicial,  // excluyente: tipo suma
)
