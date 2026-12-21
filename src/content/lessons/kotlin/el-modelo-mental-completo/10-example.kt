class Menu {
    val entradas = mutableListOf<Entrada>()
    fun opcion(texto: String, accion: () -> Unit) { entradas += Entrada(texto, accion) }
}

fun menu(bloque: Menu.() -> Unit): Menu = Menu().apply(bloque)

val principal = menu {
    opcion("Guardar") { guardar() }     // this es el Menu, implicitamente
    opcion("Salir") { salir() }
}
