open class Base
class Derivada : Base()

open class Emisor {
    open fun Base.marcar() = "Emisor sobre Base"
    open fun Derivada.marcar() = "Emisor sobre Derivada"
    fun disparar(b: Base) = b.marcar()
}

class SubEmisor : Emisor() {
    override fun Base.marcar() = "SubEmisor sobre Base"
    override fun Derivada.marcar() = "SubEmisor sobre Derivada"
}

fun main() {
    println(Emisor().disparar(Derivada()))     // Emisor sobre Base
    println(SubEmisor().disparar(Derivada()))  // SubEmisor sobre Base
}
