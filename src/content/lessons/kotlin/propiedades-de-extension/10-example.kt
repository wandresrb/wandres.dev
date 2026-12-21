fun String?.oVacio(): String = this ?: ""

val String?.estaVacioONulo: Boolean
    get() = this == null || this.isEmpty()

fun main() {
    val nombre: String? = null
    println(nombre.oVacio())          // cadena vacia, sin llamada segura
    println(nombre.estaVacioONulo)    // true
}
