// Con estado: recuerda por dentro, nadie de fuera puede leerlo ni fijarlo
@Composable
fun ContadorConEstado() {
    var valor by remember { mutableStateOf(0) }
    Button(onClick = { valor++ }) { Text("Van $valor") }
}

// Izado: sin memoria propia, el valor baja y el evento sube
@Composable
fun Contador(valor: Int, onIncrementar: () -> Unit) {
    Button(onClick = onIncrementar) { Text("Van $valor") }
}
