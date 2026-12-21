fun <T> identidad(v: T): T = v
identidad<String?>(null)      // legal: T se instancia a String?

fun <T : Any> exigente(v: T): T = v
exigente<String?>(null)       // error: String? no cumple la cota Any
