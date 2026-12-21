public inline fun <T, R> Iterable<T>.map(transform: (T) -> R): List<R> =
    mapTo(ArrayList<R>(collectionSizeOrDefault(10)), transform)

public inline fun <T> Iterable<T>.filter(predicate: (T) -> Boolean): List<T> =
    filterTo(ArrayList<T>(), predicate)
