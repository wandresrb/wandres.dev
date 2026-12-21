@Composable
fun ElectorDeDocumento(alAbrir: (Uri) -> Unit) {

    val abrir = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri -> uri?.let(alAbrir) }

    val crear = rememberLauncherForActivityResult(
        ActivityResultContracts.CreateDocument("application/pdf")
    ) { uri -> uri?.let(alAbrir) }

    Row {
        // el filtro es una lista de tipos, no una cadena
        Button(onClick = { abrir.launch(arrayOf("application/pdf", "text/*")) }) {
            Text("Abrir")
        }
        Button(onClick = { crear.launch("informe.pdf") }) { Text("Guardar como") }
    }
}
