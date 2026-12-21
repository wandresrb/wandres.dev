fun <T> filtrarIngenuo(entrada: List<Any>): List<T> {
    // Error: no se puede comprobar instancia de un tipo borrado
    return entrada.filter { it is T } as List<T>
}
