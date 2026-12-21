// Version conceptual, fiel a la idea aunque no al fuente literal
fun <T, R> Flow<T>.map(transform: suspend (T) -> R): Flow<R> = flow {
    collect { valor -> emit(transform(valor)) }
}
