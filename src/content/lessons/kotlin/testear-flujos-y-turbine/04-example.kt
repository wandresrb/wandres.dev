@Test
fun publicaLosEstadosEnOrden() = runTest {
    val vistos = mutableListOf<Estado>()
    backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) {
        modelo.estado.collect { vistos += it }      // suscrito antes de actuar
    }

    modelo.buscar("kotlin")
    advanceUntilIdle()

    assertEquals(listOf(Estado.Inicial, Estado.Cargando, Estado.Cargado), vistos)
}
