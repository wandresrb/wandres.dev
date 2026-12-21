@Composable
fun rememberEntradaDelFlujo(
    navController: NavController,
    entrada: NavBackStackEntry,
): NavBackStackEntry = remember(entrada) {
    navController.getBackStackEntry(FlujoCompra::class)
}

composable<Pago> { entrada ->
    val padre = rememberEntradaDelFlujo(navController, entrada)
    val viewModel: CompraViewModel = viewModel(padre)
    PantallaPago(viewModel)
}
