@Composable
fun BusquedaRuta(
    vm: BusquedaViewModel = hiltViewModel(),
    alAbrirDetalle: (ItemId) -> Unit,
) {
    val estado by vm.collectAsState()
    val anfitrion = remember { SnackbarHostState() }

    vm.collectSideEffect { efecto ->
        when (efecto) {
            is BusquedaEffect.AbrirDetalle -> alAbrirDetalle(efecto.id)
            is BusquedaEffect.Avisar -> anfitrion.showSnackbar(efecto.texto)
            BusquedaEffect.PedirFoco -> Unit
        }
    }

    BusquedaPantalla(estado, anfitrion, onBuscar = vm::buscar)
}
