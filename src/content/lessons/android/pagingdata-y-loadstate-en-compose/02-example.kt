@Composable
fun PantallaArticulos(viewModel: ArticulosViewModel) {
    val articulos = viewModel.articulos.collectAsLazyPagingItems()

    LazyColumn {
        items(
            count = articulos.itemCount,
            key = articulos.itemKey { it.id },
            contentType = articulos.itemContentType { "articulo" },
        ) { indice ->
            val articulo = articulos[indice]
            if (articulo != null) FilaArticulo(articulo) else FilaEsqueleto()
        }
    }
}
