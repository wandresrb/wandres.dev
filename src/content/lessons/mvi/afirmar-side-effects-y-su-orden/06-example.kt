@Test
fun `una segunda pulsacion mientras se envia no navega dos veces`() = runTest {
    val vm = LoginViewModel(auth = AuthFalso(resultado = Exito(usuario)))

    vm.test(this) {
        expectInitialState()
        containerHost.enviar(credenciales)
        containerHost.enviar(credenciales)   // doble toque
        expectState { copy(enviando = true) }
        expectState { copy(enviando = false) }
        expectSideEffect(LoginEfecto.NavegarAInicio)
        expectNoItems()
    }
}
