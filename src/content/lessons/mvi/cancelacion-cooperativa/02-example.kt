val trabajo = scope.launch {
    repeat(1000) { i ->
        delay(100)                 // punto de suspension: coopera solo
        println("paso $i")
    }
}
delay(350)
trabajo.cancel()                   // pide la cancelacion
trabajo.join()                     // espera a que de verdad termine
// o, equivalente y mas comun:  trabajo.cancelAndJoin()
