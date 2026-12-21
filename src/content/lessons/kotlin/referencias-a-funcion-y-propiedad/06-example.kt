class Documento(val titulo: String) {
    fun contiene(termino: String): Boolean = titulo.contains(termino)
}

val informe = Documento("Informe anual")

val noVinculada: (Documento, String) -> Boolean = Documento::contiene
val vinculada: (String) -> Boolean = informe::contiene

noVinculada(informe, "anual")   // hay que pasar el receptor
vinculada("anual")              // el receptor ya esta dentro
