@Composable
fun LoginScreen(viewModel: LoginViewModel) {
    val state by viewModel.collectAsState()

    viewModel.collectSideEffect { efecto ->
        when (efecto) {
            LoginSideEffect.NavegarAHome -> navController.navigate("home")
            is LoginSideEffect.MostrarError -> snackbar.showSnackbar(efecto.mensaje)
        }
    }

    Button(onClick = { viewModel.entrar(usuario, clave) }, enabled = !state.cargando) {
        Text("Entrar")
    }
}
