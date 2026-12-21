fun <T, R> Flow<T>.map(transform: suspend (T) -> R): Flow<R>
fun <T> Flow<T>.filter(predicate: suspend (T) -> Boolean): Flow<T>
suspend fun <T> Flow<T>.toList(): List<T>
