@Composable
fun PerfilScreen(viewModel: PerfilViewModel = hiltViewModel()) {
    val state by viewModel.collectAsState()

    viewModel.collectSideEffect { efecto ->
        when (efecto) {
            is PerfilEfecto.Aviso -> mostrarAviso(efecto.texto)
            is PerfilEfecto.Volver -> navegador.atras()
        }
    }

    PerfilContenido(state = state, onSeguir = viewModel::pulsarSeguir)
}
