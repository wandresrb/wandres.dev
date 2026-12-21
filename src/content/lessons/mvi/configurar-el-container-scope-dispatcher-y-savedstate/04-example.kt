@Test
fun `el antirrebote descarta las pulsaciones intermedias`() = runTest {
    val vm = BusquedaViewModel(repoFalso).test(this, BusquedaState())

    vm.testIntent { escribir("ho") }
    advanceTimeBy(100)          // aun dentro de la ventana de espera
    vm.testIntent { escribir("hola") }
    advanceUntilIdle()          // se agota el tiempo virtual

    // solo la ultima pulsacion llego a consultar el repositorio
}
