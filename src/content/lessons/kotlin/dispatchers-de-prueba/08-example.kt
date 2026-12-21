@Test
fun elDebounceDescartaLasPulsacionesRapidas() = runTest {
    val buscador = Buscador(retardoMs = 300)

    buscador.teclear("k")
    advanceTimeBy(100)      // aún no ha saltado la búsqueda
    buscador.teclear("ko")
    advanceTimeBy(100)
    buscador.teclear("kot")

    runCurrent()
    assertEquals(0, buscador.consultasLanzadas)

    advanceUntilIdle()      // deja pasar el debounce completo
    assertEquals(listOf("kot"), buscador.consultas)
}
