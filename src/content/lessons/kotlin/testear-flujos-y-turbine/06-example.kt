@Test
fun emiteCargandoYDespuesElResultado() = runTest {
    modelo.estado.test {
        assertEquals(Estado.Inicial, awaitItem())
        modelo.buscar("kotlin")
        assertEquals(Estado.Cargando, awaitItem())
        assertEquals(Estado.Cargado(listOf("Kotlin in Action")), awaitItem())
        cancelAndIgnoreRemainingEvents()
    }
}
