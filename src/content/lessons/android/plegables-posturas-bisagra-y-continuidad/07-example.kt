// Lo que debe sobrevivir a plegar y desplegar, por capas
class ModeloDeVista : ViewModel() {
    val seleccionado = MutableStateFlow<Long?>(null)     // capa uno
    val posicionMedia = MutableStateFlow(0L)             // capa tres, valor a restaurar
}

@Composable
fun Contenido(modelo: ModeloDeVista) {
    val estadoLista = rememberLazyListState()            // capa dos
    var borrador by rememberSaveable { mutableStateOf("") }
}
