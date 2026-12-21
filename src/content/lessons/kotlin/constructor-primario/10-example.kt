open class Base(val etiqueta: String) {
    init { mostrar() }                       // peligro: llamada virtual desde el constructor
    open fun mostrar() = println(etiqueta)
}

class Derivada(etiqueta: String) : Base(etiqueta) {
    private val sufijo: String = "!!"        // aun no asignado cuando corre mostrar
    override fun mostrar() = println(etiqueta + sufijo.length)   // NullPointerException
}
