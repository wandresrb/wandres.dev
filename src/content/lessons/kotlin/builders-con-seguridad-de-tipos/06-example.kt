class MenuBuilder {
    private val entradas = mutableListOf<Entrada>()

    fun opcion(texto: String, accion: String) {
        entradas += Entrada.Opcion(texto, accion)
    }

    fun submenu(texto: String, bloque: MenuBuilder.() -> Unit) {
        val hijo = MenuBuilder().apply(bloque).construir()
        entradas += Entrada.Submenu(texto, hijo)
    }

    fun construir(): Menu = Menu(entradas.toList())
}

fun menu(bloque: MenuBuilder.() -> Unit): Menu = MenuBuilder().apply(bloque).construir()
