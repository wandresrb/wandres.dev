open class Forma
class Circulo : Forma()

fun Forma.nombre() = "forma"
fun Circulo.nombre() = "circulo"

fun main() {
    val f: Forma = Circulo()
    println(f.nombre())   // forma
}
