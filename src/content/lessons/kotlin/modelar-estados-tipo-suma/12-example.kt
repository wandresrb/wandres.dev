data class Pantalla(
    val filtro: Filtro,               // comun a todos los estados
    val contenido: PantallaState,     // la parte que varia por caso
)
