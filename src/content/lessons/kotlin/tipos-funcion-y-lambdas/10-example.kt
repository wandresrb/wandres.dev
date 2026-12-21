// Las tres formas son la misma llamada
val pares1 = numeros.filter({ n -> n % 2 == 0 })
val pares2 = numeros.filter() { n -> n % 2 == 0 }
val pares3 = numeros.filter { n -> n % 2 == 0 }

// Con otros argumentos, la lambda sale fuera y el resto se queda dentro
val texto = numeros.joinToString(separator = " y ") { n -> "el $n" }

// Con dos lambdas, solo la ultima puede salir
val etiqueta = valor.fold(inicial = 0, operacion = { a, b -> a + b })
