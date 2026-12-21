private val _eventos = MutableSharedFlow<UiEvent>(
    replay = 0,                                        // nada de historia para el nuevo
    extraBufferCapacity = 1,                           // margen para no suspender
    onBufferOverflow = BufferOverflow.DROP_OLDEST,
)
val eventos: SharedFlow<UiEvent> = _eventos.asSharedFlow()

fun avisar(mensaje: String) {
    _eventos.tryEmit(UiEvent.Aviso(mensaje))   // no suspende; devuelve si entro
}
