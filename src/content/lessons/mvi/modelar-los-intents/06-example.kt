sealed interface CarritoIntent {
    // Del usuario
    data class CantidadCambiada(val linea: String, val unidades: Int) : CarritoIntent
    data object CuponAplicadoPulsado : CarritoIntent

    // Del mundo
    data class CarritoRecibido(val resultado: Resultado<List<Linea>>) : CarritoIntent
    data class ConectividadCambiada(val hayRed: Boolean) : CarritoIntent
    data class RelojAvanzado(val instante: Long) : CarritoIntent
}
