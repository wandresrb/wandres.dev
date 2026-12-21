// Android: solo dibuja, y lo hace como se espera en Android
@Composable
fun CarritoScreen(estado: CarritoEstado, onPagar: () -> Unit) {
    Column {
        estado.lineas.forEach { LineaItem(it) }
        Text(estado.total.formateado())
        Button(onClick = onPagar, enabled = estado.puedePagar) { Text("Pagar") }
    }
}
