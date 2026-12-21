val pequeno: Int = 42
// val grande: Long = pequeno        // no compila: nada se ensancha solo
val grande: Long = pequeno.toLong()  // la conversión es visible y buscable

// el ternario no existe porque if ya es una expresión
val etiqueta = if (grande > 100L) "alto" else "bajo"

// las clases son finales salvo que se declare lo contrario
class Servicio            // nadie puede heredar de esto
open class Extensible     // el permiso es explícito y deliberado
