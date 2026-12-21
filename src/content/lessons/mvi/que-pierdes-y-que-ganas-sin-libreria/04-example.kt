@Test
fun aplicarCuponReduceYEmite() = runTest {
    val vm = CarritoViewModel(repoFalso)
    val estados = mutableListOf<CarritoState>()
    val trabajo = launch(UnconfinedTestDispatcher()) { vm.estado.toList(estados) }

    vm.procesar(CarritoIntent.AplicarCupon("VERANO"))
    advanceUntilIdle()

    assertEquals(3, estados.size)
    trabajo.cancel()
}
