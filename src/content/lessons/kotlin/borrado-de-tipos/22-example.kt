inline fun <reified T> fabricar(): T =
    // T()                              // prohibido: no hay constructor garantizado
    T::class.java.getDeclaredConstructor().newInstance()   // via reflexion, sin garantia

fun <T> intermediaria(lista: List<Any>): List<T> =
    // lista.filtrarPorTipo()           // prohibido: T aqui no esta reificado
    TODO()
