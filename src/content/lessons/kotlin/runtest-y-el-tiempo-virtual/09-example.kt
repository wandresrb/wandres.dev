@Test
fun observaLosCambiosDeEstado() = runTest {
    val vistos = mutableListOf<Estado>()

    // Colector infinito: vive en backgroundScope y se cancela al acabar el test
    backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) {
        modelo.estado.collect { vistos += it }
    }

    modelo.pulsar()
    advanceUntilIdle()

    assertEquals(listOf(Estado.Inicial, Estado.Pulsado), vistos)
}
