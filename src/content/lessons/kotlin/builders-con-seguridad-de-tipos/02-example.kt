class ConsultaBuilder {
    var tabla: String = ""
    private val condiciones = mutableListOf<String>()

    fun donde(expresion: String) { condiciones += expresion }

    fun construir(): String =
        "SELECT * FROM $tabla" +
            if (condiciones.isEmpty()) "" else " WHERE " + condiciones.joinToString(" AND ")
}

fun consulta(bloque: ConsultaBuilder.() -> Unit): String =
    ConsultaBuilder().apply(bloque).construir()

val sql = consulta {
    tabla = "usuarios"
    donde("edad >= 18")
    donde("activo = true")
}
