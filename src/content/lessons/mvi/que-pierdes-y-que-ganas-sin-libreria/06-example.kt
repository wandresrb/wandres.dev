private val entrada = Channel<I>(capacity = Channel.UNLIMITED)

init {
    viewModelScope.launch {
        for (intent in entrada) manejar(intent)   // un intent cada vez, en orden
    }
}

fun procesar(intent: I) { entrada.trySend(intent) }
