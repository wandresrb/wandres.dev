@Test
fun `primero emite la cache y despues la red`() = runTest {
    val repo = ArticuloRepoImpl(local = LocalFalso(articuloLocal), remoto = RemotoFalso(articuloRemoto))

    repo.observar(id).test {
        assertEquals(articuloLocal, awaitItem())
        assertEquals(articuloRemoto, awaitItem())
        awaitComplete()
    }
}
