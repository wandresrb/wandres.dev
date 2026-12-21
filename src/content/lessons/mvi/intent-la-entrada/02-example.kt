// OJO: no es android.content.Intent. Aqui Intent es dato de dominio.
sealed interface TareasIntent {
    data class TextoCambiado(val texto: String) : TareasIntent
    data object AnadirPulsado : TareasIntent
    data class TareaAlternada(val id: String) : TareasIntent
    data class TareaBorrada(val id: String) : TareasIntent
    data object ReintentarPulsado : TareasIntent
}
