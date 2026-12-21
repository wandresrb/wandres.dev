// Confesion: el dato solo existe si el modo es edicion, pero el tipo no lo dice
val id = state.idEditando!!

// Reescritura: la invariante vive en el tipo y la asercion desaparece
sealed interface Modo {
    data object Creacion : Modo
    data class Edicion(val id: TareaId) : Modo
}
