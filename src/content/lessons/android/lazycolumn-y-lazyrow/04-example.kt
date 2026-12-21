LazyColumn(
    contentPadding = PaddingValues(vertical = 12.dp),
    verticalArrangement = Arrangement.spacedBy(8.dp),
) {
    item { Cabecera() }
    items(articulos) { articulo -> FilaArticulo(articulo) }
    item { PieDeLista() }
}
