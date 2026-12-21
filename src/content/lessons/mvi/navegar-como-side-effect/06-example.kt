@Composable
fun LoginRuta(
    vm: LoginViewModel = hiltViewModel(),
    alNavegar: (Any) -> Unit,
    alVolver: () -> Unit,
) {
    val estado by vm.collectAsState()
    val anfitrion = remember { SnackbarHostState() }

    vm.collectSideEffect { efecto ->
        when (efecto) {
            is LoginEfecto.Navegar -> alNavegar(efecto.destino)
            is LoginEfecto.Avisar -> anfitrion.showSnackbar(efecto.mensaje)
            LoginEfecto.Volver -> alVolver()
        }
    }

    LoginPantalla(estado, anfitrion, onEntrar = vm::entrar)
}
