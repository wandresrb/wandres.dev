data class TareasState(
    val borrador: String = "",
    val tareas: List<Tarea> = emptyList(),
    val filtro: Filtro = Filtro.Todas,
)

val a = TareasState(borrador = "leer")
val b = TareasState(borrador = "leer")
a == b   // true  -> mismo contenido, mismo valor
a === b  // false -> instancias distintas, y da igual
