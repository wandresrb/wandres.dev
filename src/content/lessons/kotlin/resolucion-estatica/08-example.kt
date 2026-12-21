class Caja {
    fun imprimir() = println("miembro")
}

fun Caja.imprimir() = println("extension")

fun main() {
    Caja().imprimir()   // miembro
}
