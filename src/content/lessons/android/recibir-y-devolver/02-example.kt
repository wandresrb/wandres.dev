@Composable
fun SelectorDeImagen(alElegir: (Uri) -> Unit) {

    val lanzador = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        // puede llegar con el proceso recien recreado
        if (uri != null) alElegir(uri)
    }

    Button(onClick = {
        lanzador.launch(
            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
        )
    }) { Text("Elegir imagen") }
}
