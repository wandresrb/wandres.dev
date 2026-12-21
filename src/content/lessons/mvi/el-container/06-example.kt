@Composable
fun PerfilScreen(viewModel: PerfilViewModel) {
    val state by viewModel.collectAsState()

    viewModel.collectSideEffect { efecto ->
        when (efecto) {
            is PerfilSideEffect.Navegar -> navController.navigate(efecto.ruta)
            is PerfilSideEffect.Toast -> mostrarToast(efecto.texto)
        }
    }

    Text(state.nombre)
}
