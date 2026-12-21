data class Menu(val entradas: List<Entrada>)

sealed interface Entrada {
    data class Opcion(val texto: String, val accion: String) : Entrada
    data class Submenu(val texto: String, val contenido: Menu) : Entrada
}
