// Componible con estado: recolecta el flujo y delega el dibujo.
@Composable
fun ContadorScreen(vm: ContadorViewModel = viewModel()) {
    val estado by vm.state.collectAsStateWithLifecycle()
    ContadorContenido(estado = estado, onIntent = vm::onIntent)
}

// Componible sin estado: funcion pura del estado, previsualizable y testeable.
@Composable
fun ContadorContenido(estado: ContadorState, onIntent: (ContadorIntent) -> Unit) {
    Column {
        Text("Cuenta: ${estado.cuenta} (paso ${estado.paso})")
        Button(onClick = { onIntent(ContadorIntent.Incrementar) }) { Text("Mas") }
        Button(onClick = { onIntent(ContadorIntent.Decrementar) }) { Text("Menos") }
    }
}
