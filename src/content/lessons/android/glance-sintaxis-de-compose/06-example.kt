// modulo compartido, sin dependencias de interfaz
data class ResumenTareas(
    val titulo: String,
    val pendientes: Int,
    val siguientes: List<String>,
)

fun construirResumen(tareas: List<Tarea>, limite: Int): ResumenTareas =
    ResumenTareas(
        titulo = if (tareas.isEmpty()) "Todo hecho" else "Pendientes",
        pendientes = tareas.count { !it.completada },
        siguientes = tareas.filter { !it.completada }.take(limite).map { it.titulo },
    )
