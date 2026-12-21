class Documento {
    private val partes = mutableListOf<String>()
    fun titulo(texto: String) { partes += "# $texto" }
    fun parrafo(texto: String) { partes += texto }
    override fun toString() = partes.joinToString("\n")
}

fun documento(bloque: Documento.() -> Unit): Documento = Documento().apply(bloque)

val d = documento {
    titulo("Informe")
    parrafo("Primera observacion")
}
