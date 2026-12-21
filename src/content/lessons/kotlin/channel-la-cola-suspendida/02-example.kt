import kotlinx.coroutines.channels.Channel

val canal = Channel<Int>()               // cita: capacidad cero

suspend fun productor(salida: SendChannel<Int>) {
    repeat(3) { salida.send(it) }        // suspende hasta que alguien recibe
    salida.close()
}

suspend fun consumidor(entrada: ReceiveChannel<Int>) {
    for (n in entrada) println(n)        // suspende hasta que alguien envía
}
