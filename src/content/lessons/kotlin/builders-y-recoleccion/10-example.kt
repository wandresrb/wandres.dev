suspend fun <T> Flow<T>.collect(action: suspend (T) -> Unit)   // terminal
suspend fun <T> Flow<T>.toList(): List<T>                      // terminal
suspend fun <T> Flow<T>.first(): T                             // terminal
suspend fun <T> Flow<T>.single(): T                            // terminal
fun <T> Flow<T>.launchIn(scope: CoroutineScope): Job           // terminal, no suspende
