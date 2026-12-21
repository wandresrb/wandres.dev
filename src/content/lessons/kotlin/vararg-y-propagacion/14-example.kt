val nombres: List<String> = cargarNombres()

// unir("-", *nombres)                  // no compila
unir("-", *nombres.toTypedArray())      // copia la lista a un array

val numeros: List<Int> = listOf(1, 2, 3)
suma(*numeros.toIntArray())             // para primitivos, el array especializado
