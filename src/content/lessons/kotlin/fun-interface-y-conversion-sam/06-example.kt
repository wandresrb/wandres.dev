val v: Validador = Validador { it.isNotBlank() }
val f: (String) -> Boolean = v::valida        // del nombre a la forma
val g: Validador = ::comprobar                 // de la funcion al nombre
fun comprobar(entrada: String) = entrada.length > 3
