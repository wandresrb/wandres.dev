@Composable
fun LoginRoute(viewModel: LoginViewModel, navegar: (String) -> Unit) {
    val estado by viewModel.container.stateFlow.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }

    // Orbit ya envuelve el patron correcto: coleccion unica y consciente del ciclo de vida
    viewModel.collectSideEffect { efecto ->
        when (efecto) {
            LoginSideEffect.NavegarAHome -> navegar("home")
            is LoginSideEffect.MostrarError -> snackbar.showSnackbar(efecto.mensaje)
        }
    }

    LoginScreen(estado = estado, onEntrar = viewModel::entrar)
}
