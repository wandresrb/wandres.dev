// Un callback del sistema no puede suspender: hay que comprar el derecho.
private val _pulsaciones = MutableSharedFlow<Pulsacion>(
    extraBufferCapacity = 64,
    onBufferOverflow = BufferOverflow.DROP_OLDEST,
)

fun alPulsar(p: Pulsacion) {
    _pulsaciones.tryEmit(p)   // aquí siempre entra: se pagó con buffer
}
