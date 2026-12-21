class Caja(val n: Int) {
    fun ver() = "miembro"
}
fun Caja.ver() = "extension"

// Imprime "miembro": los miembros ganan a las extensiones
// en la etapa de prioridad de grupos, antes de comparar tipos.
fun probar() = println(Caja(1).ver())
