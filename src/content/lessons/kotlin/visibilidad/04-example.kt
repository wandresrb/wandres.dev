open class Base {
    private val secreto = 1        // solo dentro de Base
    protected val heredable = 2    // Base y sus subclases
    internal val delModulo = 3     // todo el modulo
    val publico = 4                // todos
}

class Derivada : Base() {
    fun leer() = heredable         // legal
    // fun otro() = secreto        // error: private no se hereda
}
