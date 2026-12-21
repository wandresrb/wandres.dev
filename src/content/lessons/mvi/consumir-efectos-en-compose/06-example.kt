@Composable
fun CarritoRuta(
    vm: CarritoViewModel = hiltViewModel(),
    alPagar: (String) -> Unit,
    alCerrar: () -> Unit,
) {
    val estado by vm.collectAsState()
    val anfitrionSnackbar = remember { SnackbarHostState() }

    vm.collectSideEffect { efecto ->
        when (efecto) {
            is CarritoEfecto.IrAlPago -> alPagar(efecto.carritoId)
            is CarritoEfecto.AvisarStockAgotado ->
                anfitrionSnackbar.showSnackbar(efecto.producto)
            CarritoEfecto.ConfirmarBorrado -> alCerrar()
            CarritoEfecto.PedirFocoEnCupon -> Unit
        }
    }

    CarritoPantalla(estado, anfitrionSnackbar, onBorrar = vm::borrarLinea)
}
