var hayCambiosSinGuardar by remember { mutableStateOf(false) }
var mostrarDialogo by remember { mutableStateOf(false) }

BackHandler(enabled = hayCambiosSinGuardar) {
    mostrarDialogo = true
}
