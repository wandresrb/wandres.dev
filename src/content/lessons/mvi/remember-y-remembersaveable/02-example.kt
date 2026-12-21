@Composable
fun Acordeon(titulo: String, contenido: String) {
    var expandido by remember { mutableStateOf(false) }   // vive en la composicion
    Column(Modifier.clickable { expandido = !expandido }) {
        Text(titulo)
        if (expandido) Text(contenido)
    }
}
