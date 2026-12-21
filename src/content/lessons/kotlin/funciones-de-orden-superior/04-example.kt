fun multiplicadorPor(factor: Int): (Int) -> Int = { n -> n * factor }

fun validadorDeLongitud(minimo: Int, maximo: Int): (String) -> Boolean =
    { texto -> texto.length in minimo..maximo }

val triple = multiplicadorPor(3)
val esNombreValido = validadorDeLongitud(2, 40)
