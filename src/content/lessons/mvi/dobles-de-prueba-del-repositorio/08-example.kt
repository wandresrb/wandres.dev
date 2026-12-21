abstract class ArticuloRepoContrato {
    abstract fun crear(inicial: Articulo): ArticuloRepo

    @Test
    fun `observar emite el articulo inicial`() = runTest {
        val repo = crear(articuloLocal)
        assertEquals(articuloLocal, repo.observar(id).first())
    }

    @Test
    fun `refrescar no borra lo observado si falla`() = runTest { /* ... */ }
}

class ContratoDelFalso : ArticuloRepoContrato() {
    override fun crear(inicial: Articulo) = ArticuloRepoFalso(inicial)
}
