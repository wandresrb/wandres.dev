// El encadenamiento que falta, escrito a mano
inline fun <T, R> Result<T>.flatMap(f: (T) -> Result<R>): Result<R> =
    fold(onSuccess = f, onFailure = { Result.failure(it) })
