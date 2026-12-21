// Estado: solo importa el último valor conocido.
val ultimoProgreso = Channel<Int>(Channel.CONFLATED)

// Telemetría: preferimos perder muestras nuevas antes que frenar al emisor.
val muestras = Channel<Muestra>(
    capacity = 256,
    onBufferOverflow = BufferOverflow.DROP_LATEST,
)

// Comandos: no se puede perder ninguno, así que el emisor espera.
val comandos = Channel<Comando>(capacity = 16)   // SUSPEND por defecto
