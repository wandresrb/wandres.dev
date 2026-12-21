// Mal: la raiz lee todo el estado y cualquier campo invalida el arbol entero
@Composable
fun PerfilPantalla(vm: PerfilViewModel) {
    val estado by vm.container.stateFlow.collectAsStateWithLifecycle()
    Cabecera(estado)          // recibe el estado completo
    Muro(estado)              // tambien
    Filtros(estado)           // tambien
}
