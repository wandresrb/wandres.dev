inline fun <reified T> crearLista(): List<T> = emptyList()

fun <U> intermediaria(): List<U> = crearLista()          // error: U no esta conservado

inline fun <reified U> intermediaria2(): List<U> = crearLista()   // valido
