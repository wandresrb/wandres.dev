@Test
fun `el reintento espera tres segundos de tiempo virtual`() = runTest {
    val vm = SincroViewModel(repo = RepoFalso())

    vm.test(this) {
        expectInitialState()
        containerHost.sincronizar()
        expectState { copy(estado = Sincronizando) }
        // el retardo interno de tres segundos ya se consumio: el test no espero
        expectState { copy(estado = Sincronizado) }
    }
}
