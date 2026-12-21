// El fallo de una hija cancela a la otra y al ambito entero
runBlocking {
    launch {
        delay(50)
        error("fallo temprano")
    }
    launch {
        try {
            delay(5_000)
        } finally {
            println("cancelada por culpa de mi hermana")
        }
    }
}
