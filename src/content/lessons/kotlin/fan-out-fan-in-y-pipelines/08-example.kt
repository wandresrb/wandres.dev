fun CoroutineScope.enteros() = produce { var n = 1; while (true) send(n++) }

fun CoroutineScope.filtrar(entrada: ReceiveChannel<Int>, p: Int) = produce {
    for (n in entrada) if (n % p != 0) send(n)
}

coroutineScope {
    var canal = enteros()
    repeat(20) {
        val primo = canal.receive()
        println(primo)
        canal = filtrar(canal, primo)
    }
    coroutineContext.cancelChildren()   // sin esto, veinte corrutinas eternas
}
