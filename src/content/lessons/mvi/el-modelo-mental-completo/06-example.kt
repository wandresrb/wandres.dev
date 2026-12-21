@Composable
fun PerfilRoute(vm: PerfilViewModel = hiltViewModel()) {
    val state by vm.container.stateFlow.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) {
        vm.container.sideEffectFlow.collect { efecto ->
            when (efecto) {
                is PerfilEfecto.Avisar -> mostrarAviso(efecto.mensaje)
                PerfilEfecto.VolverAtras -> navegar.popBackStack()
            }
        }
    }
    PerfilScreen(state = state, onIntent = vm::enviar)
}
