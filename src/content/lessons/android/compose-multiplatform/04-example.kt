// commonMain: identico a lo que ya escribes en Android
@Composable
fun PantallaSuscripcion(estado: EstadoVisible, onRenovar: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(24.dp)) {
        Text(text = estado.titulo, style = MaterialTheme.typography.headlineSmall)
        Spacer(Modifier.height(12.dp))
        Button(onClick = onRenovar) { Text("Renovar") }
    }
}

// iosMain: el punto de entrada que iOS entiende
fun MainViewController(): UIViewController = ComposeUIViewController {
    AppTheme { PantallaSuscripcion(estado, onRenovar = { /* ... */ }) }
}
