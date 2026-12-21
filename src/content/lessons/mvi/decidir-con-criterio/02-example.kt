// El nucleo escrito a mano: corto de escribir, largo de mantener
abstract class MviViewModel<S, E>(inicial: S) : ViewModel() {
    private val _estado = MutableStateFlow(inicial)
    val estado: StateFlow<S> = _estado.asStateFlow()
    private val _efectos = Channel<E>(Channel.BUFFERED)
    val efectos: Flow<E> = _efectos.receiveAsFlow()
    private val turno = Mutex()

    protected fun intent(bloque: suspend IntentScope<S, E>.() -> Unit) {
        viewModelScope.launch { IntentScope(_estado, _efectos, turno).bloque() }
    }
}
