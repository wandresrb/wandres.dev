LazyVerticalGrid(
    columns = GridCells.Adaptive(minSize = 148.dp),
    contentPadding = PaddingValues(12.dp),
    horizontalArrangement = Arrangement.spacedBy(12.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
) {
    items(fotos, key = { it.id }) { foto -> Miniatura(foto) }
}
