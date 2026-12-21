// Conceptualmente, cada uno cabe en una linea
fun <T, R> Flow<T>.map(f: suspend (T) -> R): Flow<R> =
    transform { emit(f(it)) }

fun <T> Flow<T>.filter(p: suspend (T) -> Boolean): Flow<T> =
    transform { if (p(it)) emit(it) }

fun <T> Flow<T>.onEach(a: suspend (T) -> Unit): Flow<T> =
    transform { a(it); emit(it) }
