fun esPar(n: Int): Boolean = n % 2 == 0

val referencia: (Int) -> Boolean = ::esPar
val pares = listOf(1, 2, 3, 4).filter(::esPar)

// Referencia no vinculada: el receptor se vuelve el primer parametro
val longitud: (String) -> Int = String::length
val mayusculas: (String) -> String = String::uppercase
