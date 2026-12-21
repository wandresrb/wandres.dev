interface Informe {
    val lineas: List<String>
    val resumen: String                       // se recorre entero en cada lectura
        get() = lineas.joinToString(limit = 3)
}

class InformeCacheado(override val lineas: List<String>) : Informe {
    override val resumen: String by lazy { calcular() }      // el caché vive en la clase
    private fun calcular(): String = lineas.joinToString(limit = 3)
}
