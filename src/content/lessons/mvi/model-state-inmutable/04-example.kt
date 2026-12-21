// Cargando, Error y Lista son excluyentes: solo uno puede ser cierto
sealed interface Contenido {
    data object Cargando : Contenido
    data class Error(val mensaje: String) : Contenido
    data class Lista(val tareas: List<Tarea>) : Contenido
}
