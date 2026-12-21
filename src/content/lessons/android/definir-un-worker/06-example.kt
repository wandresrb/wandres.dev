override suspend fun doWork(): Result {
    if (runAttemptCount >= MAX_INTENTOS) {
        return Result.failure(workDataOf("motivo" to "agotados los intentos"))
    }
    // ...
}
