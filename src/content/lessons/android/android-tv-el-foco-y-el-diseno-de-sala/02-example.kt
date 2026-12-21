@Composable
fun FilaDeCatalogo(titulos: List<Titulo>, alAbrir: (Titulo) -> Unit) {
    val restaurador = rememberFocusRestorer()
    LazyRow(modifier = Modifier.focusRestorer { restaurador.requestFocus() }) {
        items(titulos, key = { it.id }) { titulo ->
            var enfocado by remember { mutableStateOf(false) }
            Card(
                onClick = { alAbrir(titulo) },
                modifier = Modifier
                    .onFocusChanged { enfocado = it.isFocused }
                    .scale(if (enfocado) 1.1f else 1f),
            ) { Portada(titulo) }
        }
    }
}
