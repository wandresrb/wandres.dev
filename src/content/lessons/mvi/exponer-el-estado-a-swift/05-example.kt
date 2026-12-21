// commonMain
class Cancelable(private val job: Job) {
    fun cancelar() = job.cancel()
}

fun <T : Any> Flow<T>.observar(
    scope: CoroutineScope,
    alEmitir: (T) -> Unit,
): Cancelable {
    val job = scope.launch { collect { alEmitir(it) } }
    return Cancelable(job)
}
