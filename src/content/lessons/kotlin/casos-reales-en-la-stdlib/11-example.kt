public inline fun <T, R : Comparable<R>> Iterable<T>.sortedBy(
    crossinline selector: (T) -> R?
): List<T> = sortedWith(compareBy { selector(it) })

// En cambio aqui el selector se invoca en el bucle, sin modificador
public inline fun <T, R : Comparable<R>> Iterable<T>.maxByOrNull(selector: (T) -> R): T? {
    // recorre y compara en el sitio
    return null
}
