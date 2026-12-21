data class Usuario(val nombre: String, val correo: String?)

// Un deserializador no consciente de Kotlin puede producir un Usuario
// con nombre nulo, ignorando el constructor y sus comprobaciones.
