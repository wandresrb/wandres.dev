sealed interface TareasIntent {
    data object Cargar : TareasIntent
    data class TextoCambiado(val texto: String) : TareasIntent
    data class TareaMarcada(val id: String) : TareasIntent
}

sealed interface TareasEfecto {
    data class MostrarSnackbar(val mensaje: String) : TareasEfecto
    data object NavegarAtras : TareasEfecto
}
