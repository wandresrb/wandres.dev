// una extensión se resuelve por el tipo declarado, no por el real
open class Base
class Derivada : Base()

fun Base.nombre() = "base"
fun Derivada.nombre() = "derivada"

val x: Base = Derivada()
val cual = x.nombre()   // "base": despacho estático, no polimórfico
