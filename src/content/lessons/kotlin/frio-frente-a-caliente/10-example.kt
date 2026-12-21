@Test fun estadoCaliente() = runTest {
    val compartido = fuente.shareIn(backgroundScope, SharingStarted.Eagerly, replay = 1)
    val vistos = mutableListOf<Int>()
    val trabajo = backgroundScope.launch { compartido.toList(vistos) }
    advanceUntilIdle()          // el tiempo virtual sustituye a la espera real
    assertEquals(listOf(1, 2, 3), vistos)
    trabajo.cancel()            // hay que cancelar: nadie más lo hará
}
