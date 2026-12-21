// Cada una de estas corrutinas secuestra un hilo del pool de computo
repeat(8) {
    launch(Dispatchers.Default) {
        Thread.sleep(5_000)      // bloquea: el hilo no puede hacer nada mas
    }
}

// La siguiente no se ejecutara hasta que alguna de las anteriores termine
launch(Dispatchers.Default) { println("tarea trivial") }
