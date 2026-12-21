data class CarritoState(
    val lineas: List<Linea> = emptyList(),
    val cupon: String = "",
    val errorCupon: String? = null,       // afecta a un campo
    val fase: Fase = Fase.Inactiva,       // afecta a la pantalla entera
) {
    sealed interface Fase {
        data object Inactiva : Fase
        data object Cargando : Fase
        data class Fallida(val motivo: Motivo) : Fase
    }
}
