interface Presentador<S : Any, I : Any, E : Any> {
    val estado: StateFlow<S>
    val efectos: Flow<E>
    fun procesar(intent: I)
}
