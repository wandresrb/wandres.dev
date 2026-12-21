@Test
fun `un login fallido avisa del error y no navega`() = runTest {
    val vm = LoginViewModel(auth = AuthFalso(resultado = Fallo(CredencialesInvalidas)))

    vm.test(this) {
        expectInitialState()
        containerHost.enviar(credenciales)
        expectState { copy(enviando = true) }
        expectState { copy(enviando = false, error = "Credenciales invalidas") }
        expectSideEffect(LoginEfecto.Avisar("Credenciales invalidas"))
        expectNoItems()
    }
}
