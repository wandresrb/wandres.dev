@Composable
fun PerfilScreen(vm: PerfilViewModel) {
    val nombre by vm.nombre.collectAsStateWithLifecycle()
    val cargando by vm.cargando.collectAsStateWithLifecycle()
    val error by vm.error.collectAsStateWithLifecycle()
    // tres fuentes que cambian en momentos distintos: aqui nacen las combinaciones sin sentido
}
