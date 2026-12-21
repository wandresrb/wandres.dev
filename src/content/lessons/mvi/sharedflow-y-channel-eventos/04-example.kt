@Composable
fun LoginScreen(viewModel: LoginViewModel, navegar: (String) -> Unit) {
    val ciclo = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(Unit) {
        ciclo.repeatOnLifecycle(Lifecycle.State.STARTED) {
            viewModel.eventos.collect { evento ->
                when (evento) {
                    UiEvent.NavegarAHome -> navegar("home")
                    is UiEvent.Aviso -> snackbar.showSnackbar(evento.mensaje)
                }
            }
        }
    }
}
