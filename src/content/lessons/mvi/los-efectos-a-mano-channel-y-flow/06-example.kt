@Composable
fun CarritoPantalla(vm: CarritoViewModel, nav: NavController) {
    val estado by vm.estado.collectAsStateWithLifecycle()
    val ciclo = LocalLifecycleOwner.current

    LaunchedEffect(vm, ciclo) {
        ciclo.repeatOnLifecycle(Lifecycle.State.STARTED) {
            vm.efectos.collect { efecto ->
                when (efecto) {
                    is CarritoEfecto.IrAlPago -> nav.navigate("pago")
                    CarritoEfecto.ConfirmarBorrado -> Unit
                }
            }
        }
    }
}
