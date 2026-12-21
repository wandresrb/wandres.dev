@Composable
fun TareasScreen(viewModel: TareasViewModel) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    when {
        state.cargando -> Indicador()
        state.error != null -> ErrorView(state.error!!)
        else -> Lista(state.tareas)
    }
}
