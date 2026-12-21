// Estado de conexión: al último le importa el presente, no la historia.
val conexion = MutableSharedFlow<Estado>(
    replay = 1,
    onBufferOverflow = BufferOverflow.DROP_OLDEST,
)

// Comandos del usuario: ninguno puede perderse, el emisor espera.
val comandos = MutableSharedFlow<Comando>(extraBufferCapacity = 8)
