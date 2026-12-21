// La pantalla no sabe de dónde viene el estado ni a dónde va el evento
@Composable
fun ContadorScreen(estado: ContadorState, onIntent: (ContadorIntent) -> Unit) {
    Column {
        Text("Valor: ${estado.valor}")
        Button(onClick = { onIntent(ContadorIntent.Incrementar) }) {
            Text("Sumar")
        }
    }
}
