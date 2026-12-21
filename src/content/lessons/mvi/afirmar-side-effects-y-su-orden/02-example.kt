@Test
fun `un login correcto avisa y despues navega`() = runTest {
    val vm = LoginViewModel(auth = AuthFalso(resultado = Exito(usuario)))

    vm.test(this) {
        expectInitialState()
        containerHost.enviar(credenciales)
        expectState { copy(enviando = true) }
        expectState { copy(enviando = false) }
        expectSideEffect(LoginEfecto.Avisar("Bienvenido"))
        expectSideEffect(LoginEfecto.NavegarAInicio)
    }
}
