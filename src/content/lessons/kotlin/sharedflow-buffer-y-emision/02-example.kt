val eventos = MutableSharedFlow<Evento>(
    replay = 0,
    extraBufferCapacity = 0,
    onBufferOverflow = BufferOverflow.SUSPEND,   // valores por defecto
)
