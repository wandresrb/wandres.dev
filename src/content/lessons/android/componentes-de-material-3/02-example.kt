Scaffold(
    modifier = Modifier.nestedScroll(comportamiento.nestedScrollConnection),
    topBar = { LargeTopAppBar(title = { Text(titulo) }, scrollBehavior = comportamiento) },
    bottomBar = { BarraNavegacion(destino, alCambiar) },
    snackbarHost = { SnackbarHost(estadoMensajes) },
) { relleno ->
    LazyColumn(
        modifier = Modifier.fillMaxSize().consumeWindowInsets(relleno),
        contentPadding = relleno,
    ) {
        items(elementos, key = { it.id }) { FilaElemento(it) }
    }
}
