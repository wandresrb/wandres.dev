suspend fun <T> CompletableFuture<T>.esperar(): T =
    suspendCancellableCoroutine { cont ->
        whenComplete { valor, error ->
            when {
                error == null -> cont.resume(valor)
                error is CancellationException -> cont.cancel(error)
                else -> cont.resumeWithException(error.cause ?: error)
            }
        }
        cont.invokeOnCancellation { cancel(true) }
    }
