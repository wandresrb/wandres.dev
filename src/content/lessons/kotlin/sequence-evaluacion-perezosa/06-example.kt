val descripcion = numeros.asSequence()
    .map { it * 2 }        // intermedia: no se ejecuta nada
    .filter { it > 10 }    // intermedia: sigue sin ejecutarse nada

val resultado = descripcion.toList()   // terminal: aqui ocurre todo
