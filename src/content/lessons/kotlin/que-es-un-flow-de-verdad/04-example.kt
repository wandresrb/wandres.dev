// La forma que se escribe
flujo.collect { valor -> println(valor) }

// Lo que ocurre por debajo, aproximadamente
flujo.collect(object : FlowCollector<Int> {
    override suspend fun emit(value: Int) { println(value) }
})
