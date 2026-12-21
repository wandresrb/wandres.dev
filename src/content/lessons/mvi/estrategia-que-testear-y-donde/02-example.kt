@Test
fun `el reintento cancela la carga anterior y publica solo la ultima`() = runTest {
    val repo = RepoFalso(retardoMs = 500)
    val vm = ListaViewModel(repo)

    vm.test(this) {
        expectInitialState()
        containerHost.cargar()
        expectState { copy(cargando = true) }
        advanceTimeBy(200)
        containerHost.cargar()               // segunda peticion, la primera sigue viva
        advanceUntilIdle()
        expectState { copy(cargando = false, items = repo.ultimoLote) }
        expectNoItems()
    }
}
