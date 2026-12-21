val estado = rememberLazyListState()

LazyColumn(state = estado) {
    items(articulos, key = { it.id }) { articulo -> FilaArticulo(articulo) }
}
