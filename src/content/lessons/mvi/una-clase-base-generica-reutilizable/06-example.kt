class Contenedor<S : Any, E : Any>(
    estadoInicial: S,
    private val alcance: CoroutineScope,
) {
    private val _estado = MutableStateFlow(estadoInicial)
    val estado: StateFlow<S> = _estado.asStateFlow()

    private val _efectos = Channel<E>(capacity = Channel.BUFFERED)
    val efectos: Flow<E> = _efectos.receiveAsFlow()

    fun reducir(bloque: (S) -> S) = _estado.update(bloque)
    fun emitir(efecto: E) { _efectos.trySend(efecto) }
    fun lanzar(bloque: suspend () -> Unit) = alcance.launch { bloque() }
}
