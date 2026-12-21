@Composable
fun PerfilScreen(viewModel: PerfilViewModel) {
    val estado by viewModel.container.stateFlow.collectAsStateWithLifecycle()

    Column {
        Cabecera(nombre = estado.nombre)              // solo se recompone si cambia nombre
        Contador(valor = estado.mensajesSinLeer)      // solo se recompone si cambia el contador
        Lista(items = estado.items, onClick = viewModel::abrir)
    }
}
