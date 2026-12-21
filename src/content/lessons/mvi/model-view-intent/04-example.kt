@Composable
fun ContadorScreen(vm: ContadorViewModel = viewModel()) {
    val state by vm.state.collectAsStateWithLifecycle()
    Column {
        Text("Cuenta: ${state.cuenta}")
        Button(onClick = { vm.onIntent(ContadorIntent.Incrementar) }) { Text("+") }
        Button(onClick = { vm.onIntent(ContadorIntent.Decrementar) }) { Text("-") }
    }
}
