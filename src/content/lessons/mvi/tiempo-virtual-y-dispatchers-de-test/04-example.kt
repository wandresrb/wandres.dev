@Test
fun `el rebote descarta las pulsaciones intermedias`() = runTest {
    val vm = BuscadorViewModel(repo = RepoFalso())

    vm.test(this) {
        expectInitialState()
        containerHost.escribir("k")
        containerHost.escribir("ko")
        containerHost.escribir("kotlin")
        expectState { copy(consulta = "k") }
        expectState { copy(consulta = "ko") }
        expectState { copy(consulta = "kotlin") }

        advanceTimeBy(299)
        expectNoItems()          // aun no ha saltado el rebote

        advanceTimeBy(2)
        expectState { copy(buscando = true) }
    }
}
