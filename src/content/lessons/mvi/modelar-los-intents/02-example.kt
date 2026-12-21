sealed interface CarritoIntent {
    data object PantallaMostrada : CarritoIntent
    data class CantidadCambiada(val linea: String, val unidades: Int) : CarritoIntent
    data class LineaDeslizada(val linea: String) : CarritoIntent
    data class CuponEscrito(val texto: String) : CarritoIntent
    data object CuponAplicadoPulsado : CarritoIntent
    data object ReintentoPulsado : CarritoIntent
}
