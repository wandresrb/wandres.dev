@Test
fun `guardar con error deja el estado limpio y emite un aviso`() = runTest {
    val viewModel = CarritoViewModel(repositorio = RepositorioFake(exito = false))

    viewModel.efectos.test {
        viewModel.state.test {
            assertEquals(CarritoState(), awaitItem())
            viewModel.enviar(CarritoIntent.GuardarPulsado)
            assertTrue(awaitItem().cargando)
            assertFalse(awaitItem().cargando)
            cancelAndIgnoreRemainingEvents()
        }

        assertEquals(CarritoEfecto.MostrarAviso("Sin conexion"), awaitItem())
        expectNoEvents()
        cancelAndIgnoreRemainingEvents()
    }
}
