@Test
fun `pulsar seguir marca enviando y termina siguiendo`() = runTest {
    val vm = PerfilViewModel(repoFalso, SavedStateHandle(mapOf("usuarioId" to "42")))
    vm.test(this) {
        expectInitialState()
        containerHost.pulsarSeguir()
        expectState { copy(enviando = true) }
        expectState { copy(enviando = false, siguiendo = true) }
    }
}
