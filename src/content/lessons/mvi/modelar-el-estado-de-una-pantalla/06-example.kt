sealed interface Contenido {
    data object Cargando : Contenido
    data class Fallo(val mensaje: String, val reintentable: Boolean) : Contenido
    data object Vacio : Contenido
    data class Lista(val tareas: List<Tarea>) : Contenido
}

data class TareasState(
    val contenido: Contenido = Contenido.Cargando,
    val borrador: String = "",
    val refrescando: Boolean = false,
) {
    val puedeAnadir: Boolean get() = borrador.isNotBlank()
}
