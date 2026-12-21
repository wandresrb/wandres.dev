val trabajo = scope.launch {
    try {
        repeat(1_000) { i ->
            delay(100)           // punto de suspension: aqui se puede cancelar
            println("paso $i")
        }
    } finally {
        println("limpieza")      // se ejecuta igualmente
    }
}

delay(350)
trabajo.cancelAndJoin()
