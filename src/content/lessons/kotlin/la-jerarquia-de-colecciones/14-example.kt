class Carrito {
    private val items = mutableListOf<Linea>()

    // Fuga: el llamante recibe la misma instancia que muta por dentro
    val lineas: List<Linea> get() = items

    // Copia defensiva: independiente, a cambio de una asignacion por llamada
    fun lineasEstables(): List<Linea> = items.toList()
}
