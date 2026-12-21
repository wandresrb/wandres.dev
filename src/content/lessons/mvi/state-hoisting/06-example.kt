// Version comoda: sostiene el estado por defecto y delega en la izada
@Composable
fun Buscador(alBuscar: (String) -> Unit) {
    var texto by rememberSaveable { mutableStateOf("") }
    Buscador(texto = texto, onTextoCambiado = { texto = it }, alBuscar = alBuscar)
}

// Version izada: sin memoria, gobernable desde fuera
@Composable
fun Buscador(texto: String, onTextoCambiado: (String) -> Unit, alBuscar: (String) -> Unit)
