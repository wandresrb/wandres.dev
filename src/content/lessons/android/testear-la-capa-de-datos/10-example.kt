@Test fun emiteLaCacheYLuegoLaRedYNoDuplicaPeticiones() = runTest {
    dao.insertar(Nota(id = 1, titulo = "En cache"))
    servidor.enqueue(MockResponse().setBodyDelay(50, MILLISECONDS).setBody(unaNota("Del servidor")))

    repositorio.observarNotas().test {
        assertThat(awaitItem().map { it.titulo }).containsExactly("En cache")
        assertThat(awaitItem().map { it.titulo }).containsExactly("Del servidor")
        cancelAndIgnoreRemainingEvents()
    }

    assertThat(dao.contar()).isEqualTo(1)
    assertThat(servidor.requestCount).isEqualTo(1)
}
