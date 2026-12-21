// Con estado: solo sostiene y conecta. Es el unico que conoce el ViewModel
@Composable
fun PerfilRoute(viewModel: PerfilViewModel) {
    val estado by viewModel.container.stateFlow.collectAsStateWithLifecycle()
    PerfilScreen(
        estado = estado,
        onGuardar = viewModel::guardar,
        onNombreCambiado = viewModel::cambiarNombre,
    )
}

// Sin estado: no sabe que existe un ViewModel. Se prueba y se previsualiza sola
@Composable
fun PerfilScreen(
    estado: PerfilState,
    onGuardar: () -> Unit,
    onNombreCambiado: (String) -> Unit,
) { /* solo describe */ }
