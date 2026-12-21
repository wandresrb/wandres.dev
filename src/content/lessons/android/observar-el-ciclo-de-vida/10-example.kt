@Composable
fun Pantalla(vm: PantallaViewModel = viewModel()) {
    val estado by vm.estado.collectAsStateWithLifecycle()

    LifecycleStartEffect(Unit) {
        sensores.registrar(oyente)
        onStopOrDispose { sensores.desregistrar(oyente) }
    }

    Contenido(estado)
}
