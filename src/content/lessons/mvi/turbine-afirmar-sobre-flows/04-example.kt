@Test
fun `reintentar muestra carga y luego contenido`() = runTest {
    val viewModel = CarritoViewModel(repositorio = RepositorioFake(exito = true))

    viewModel.state.test {
        assertEquals(CarritoState(), awaitItem())

        viewModel.enviar(CarritoIntent.ReintentoPulsado)

        assertTrue(awaitItem().cargando)
        val cargado = awaitItem()
        assertFalse(cargado.cargando)
        assertEquals(3, cargado.lineas.size)

        expectNoEvents()
        cancelAndIgnoreRemainingEvents()
    }
}
