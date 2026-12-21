fun CoroutineScope.numeros(hasta: Int): ReceiveChannel<Int> = produce {
    for (n in 1..hasta) send(n)
}   // al terminar el bloque, el canal se cierra solo
