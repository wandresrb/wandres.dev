@Test
fun laConflacionSeComeElEstadoIntermedio() = runTest {
    val estado = MutableStateFlow(0)

    estado.test {
        assertEquals(0, awaitItem())     // valor actual al suscribirse
        estado.value = 1
        estado.value = 2                 // el 1 puede no llegar nunca
        assertEquals(2, awaitItem())
        estado.value = 2                 // igual al actual: no emite
        expectNoEvents()
        cancelAndIgnoreRemainingEvents()
    }
}
