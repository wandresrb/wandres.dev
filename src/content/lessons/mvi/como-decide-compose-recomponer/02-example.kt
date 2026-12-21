@Composable
fun Pantalla(vm: PerfilViewModel) {
    val state by vm.collectAsState()   // este scope lee el estado
    Cabecera(nombre = state.nombre)     // recibe un String
    Contador(valor = state.mensajes)    // recibe un Int
}
