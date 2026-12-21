@Composable
fun ListaRuta(
    vm: ListaViewModel = hiltViewModel(),
    entrada: NavBackStackEntry,
    alAbrirSelector: () -> Unit,
) {
    val estado by vm.collectAsState()

    LaunchedEffect(entrada) {
        entrada.savedStateHandle
            .getStateFlow<String?>(ClavesResultado.FILTRO, null)
            .filterNotNull()
            .collect { nombre ->
                vm.aplicarFiltro(Filtro.valueOf(nombre))
                entrada.savedStateHandle.remove<String>(ClavesResultado.FILTRO)
            }
    }

    ListaPantalla(estado, onFiltrar = alAbrirSelector)
}
