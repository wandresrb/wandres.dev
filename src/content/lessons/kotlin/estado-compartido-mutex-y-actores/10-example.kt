sealed interface Mensaje
data class Sumar(val n: Int) : Mensaje
data class Leer(val respuesta: CompletableDeferred<Int>) : Mensaje

fun CoroutineScope.contador(): SendChannel<Mensaje> {
    val buzon = Channel<Mensaje>(capacity = 64)
    launch {
        var valor = 0                       // estado privado de esta corrutina
        for (m in buzon) when (m) {
            is Sumar -> valor += m.n
            is Leer -> m.respuesta.complete(valor)
        }
    }
    return buzon
}
