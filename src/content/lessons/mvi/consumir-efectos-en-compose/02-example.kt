@Composable
fun CarritoScreen(vm: CarritoViewModel, nav: NavController) {
    val estado by vm.estado.collectAsStateWithLifecycle()
    val duenio = LocalLifecycleOwner.current

    LaunchedEffect(vm, duenio) {
        duenio.lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            vm.efectos.collect { efecto -> manejar(efecto, nav) }
        }
    }

    CarritoContenido(estado, onBorrar = vm::borrarLinea)
}
