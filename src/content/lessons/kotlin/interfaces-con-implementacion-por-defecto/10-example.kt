// Algoritmo compartido: interfaz. Se puede combinar con otras.
interface Reintentable {
    val intentos: Int
    fun ejecutar(): Boolean
    fun ejecutarConReintentos(): Boolean =
        (1..intentos).any { ejecutar() }
}

// Estado compartido e invariante: clase abstracta.
abstract class Conexion(protected val destino: String) {
    init { require(destino.isNotBlank()) }
    abstract fun abrir()
}
