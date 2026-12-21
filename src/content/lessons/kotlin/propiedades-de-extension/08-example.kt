// Mal: forma de propiedad, coste lineal y consumo de la secuencia
val <T> Sequence<T>.tamano: Int
    get() = count()

// Bien: la forma de funcion avisa de que ahi se hace trabajo
fun <T> Sequence<T>.tamano(): Int = count()
