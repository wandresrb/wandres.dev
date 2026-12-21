class Caja {
    fun imprimir() = println("miembro sin argumentos")
}

fun Caja.imprimir(prefijo: String) = println("$prefijo extension")

fun main() {
    Caja().imprimir()          // miembro sin argumentos
    Caja().imprimir("hola")    // hola extension
}
