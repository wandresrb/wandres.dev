object Registro {
    private val destinos = mutableListOf<Destino>()

    var nivel: Nivel = Nivel.INFO

    init {
        destinos += ConsolaDestino()
    }

    fun log(mensaje: String) {
        if (nivel <= Nivel.INFO) destinos.forEach { it.escribe(mensaje) }
    }
}
