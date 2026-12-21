class Contador {
    var valor: Int = 0
        private set                    // se lee fuera, se escribe solo aqui

    fun incrementar() { valor++ }
}
