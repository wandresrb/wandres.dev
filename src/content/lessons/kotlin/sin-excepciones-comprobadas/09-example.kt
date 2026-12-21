val a: Int = texto.toInt()          // lanza si el formato es invalido
val b: Int? = texto.toIntOrNull()   // el fallo esta en el tipo, comprobado

// El compilador obliga a tratar el caso, sin reglas especiales
val puerto = texto.toIntOrNull() ?: 8080
