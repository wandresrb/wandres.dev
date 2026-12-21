@Composable
fun DetalleScreen(id: String, estado: DetalleState, snackbar: SnackbarHostState) {
    // Cambia el id: cancela la carga anterior y arranca la nueva
    LaunchedEffect(id) { viewModel.cargar(id) }

    // Se relanza solo cuando aparece un error distinto
    LaunchedEffect(estado.error) {
        estado.error?.let { snackbar.showSnackbar(it) }
    }
}
