@Composable
fun TarjetaUsuario(nombre: String, conectado: Boolean) {
    Column {
        Text(text = nombre)
        if (conectado) {
            Text(text = "En linea")
        }
    }
}
