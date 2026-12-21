suspend fun atenderPrimero(a: ReceiveChannel<String>, b: ReceiveChannel<String>): String =
    select {
        a.onReceive { "de a: $it" }
        b.onReceive { "de b: $it" }
    }
