@Composable
fun PantallaDeReloj(elementos: List<Resumen>) {
    AppScaffold {
        val estado = rememberTransformingLazyColumnState()
        ScreenScaffold(scrollState = estado) { relleno ->
            TransformingLazyColumn(state = estado, contentPadding = relleno) {
                items(elementos, key = { it.id }) { elemento ->
                    TitleCard(
                        onClick = { abrir(elemento.id) },
                        title = { Text(elemento.titulo, maxLines = 1) },
                    )
                }
            }
        }
    }
}
