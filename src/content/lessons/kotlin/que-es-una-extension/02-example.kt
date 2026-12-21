// archivo: Texto.kt
package dominio.texto

fun String.esPalindromo(): Boolean {
    val limpio = lowercase().filter { it.isLetterOrDigit() }
    return limpio == limpio.reversed()
}

fun main() {
    println("Anita lava la tina".esPalindromo())  // true
}
