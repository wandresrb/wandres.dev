data class EstadoPantalla(
    val cargando: Boolean = false,
    val consulta: String = "",
    val resultados: List<String> = emptyList(),
    val error: String? = null,
)

val inicial = EstadoPantalla()
val buscando = inicial.copy(cargando = true, consulta = "kotlin")
val resuelto = buscando.copy(cargando = false, resultados = listOf("a", "b"))
