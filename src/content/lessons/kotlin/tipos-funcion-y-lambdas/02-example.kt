val duplicar: (Int) -> Int = { n -> n * 2 }
val concatenar: (String, String) -> String = { a, b -> a + b }
val registrar: (String) -> Unit = { linea -> println(linea) }
val constante: () -> String = { "sin argumentos" }

val callbackOpcional: ((Int) -> Int)? = null      // la funcion puede faltar
val resultadoOpcional: (Int) -> Int? = { null }   // la funcion siempre esta
