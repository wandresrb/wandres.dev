LazyVerticalGrid(columns = GridCells.Adaptive(minSize = 148.dp)) {
    item(span = { GridItemSpan(maxLineSpan) }) { CabeceraSeccion("Recientes") }

    items(fotos, key = { it.id }) { foto -> Miniatura(foto) }

    item(span = { GridItemSpan(maxLineSpan) }) { PieDeSeccion() }
}
