// Interfaz con estructura pero sin negocio: un sosten de estado recordado
class FiltroUiState(inicial: Filtro) {
    var abierto by mutableStateOf(false)
        private set
    var seleccion by mutableStateOf(inicial)
        private set

    fun alternar() { abierto = !abierto }
    fun elegir(nuevo: Filtro) { seleccion = nuevo }
}

@Composable
fun rememberFiltroUiState(inicial: Filtro) = remember(inicial) { FiltroUiState(inicial) }
