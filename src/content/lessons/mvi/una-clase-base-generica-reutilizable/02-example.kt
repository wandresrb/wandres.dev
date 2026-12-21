abstract class BaseViewModel<S : Any, I : Any, E : Any>(
    estadoInicial: S,
) : ViewModel() {

    private val _estado = MutableStateFlow(estadoInicial)
    val estado: StateFlow<S> = _estado.asStateFlow()

    private val _efectos = Channel<E>(capacity = Channel.BUFFERED)
    val efectos: Flow<E> = _efectos.receiveAsFlow()

    protected val actual: S get() = _estado.value

    abstract fun procesar(intent: I)

    protected fun reducir(bloque: (S) -> S) = _estado.update(bloque)

    protected fun emitir(efecto: E) {
        _efectos.trySend(efecto).getOrElse { log.warn("efecto perdido: $efecto") }
    }

    override fun onCleared() {
        _efectos.close()
        super.onCleared()
    }
}
