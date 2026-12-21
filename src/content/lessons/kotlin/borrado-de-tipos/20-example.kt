inline fun <reified T> Iterable<*>.filtrarPorTipo(): List<T> =
    filterIsInstance<T>()

val mezcla: List<Any> = listOf(1, "a", 2, "b")
val soloTextos: List<String> = mezcla.filtrarPorTipo()
