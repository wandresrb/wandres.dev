LazyVerticalStaggeredGrid(
    columns = StaggeredGridCells.Adaptive(minSize = 160.dp),
    verticalItemSpacing = 8.dp,
    horizontalArrangement = Arrangement.spacedBy(8.dp),
) {
    item(span = StaggeredGridItemSpan.FullLine) { Cabecera() }
    items(fotos, key = { it.id }, contentType = { "foto" }) { foto ->
        Miniatura(foto, alturaRelativa = foto.proporcion)
    }
}
