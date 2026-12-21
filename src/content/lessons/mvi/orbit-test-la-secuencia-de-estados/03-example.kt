@Test
fun `la carga emite cargando y luego la lista`() = runTest {
    val vm = ListaViewModel(repo = RepoFalso(items = listOf(item1, item2)))

    vm.test(this) {
        expectInitialState()
        containerHost.cargar()
        expectState { copy(cargando = true) }
        expectState { copy(cargando = false, items = listOf(item1, item2)) }
    }
}
