// Extension util: capturar todo menos lo que nunca debe capturarse
inline fun <T> runCatchingCancelable(bloque: () -> T): Result<T> =
    try {
        Result.success(bloque())
    } catch (e: CancellationException) {
        throw e
    } catch (e: Throwable) {
        Result.failure(e)
    }
