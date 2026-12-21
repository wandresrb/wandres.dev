LazyColumn {
    if (articulos.loadState.refresh is LoadState.Loading) {
        item(contentType = "cargando") { CargaCompleta() }
    }

    items(count = articulos.itemCount, key = articulos.itemKey { it.id }) { i ->
        articulos[i]?.let { FilaArticulo(it) }
    }

    when (val estado = articulos.loadState.append) {
        is LoadState.Loading -> item { PieCargando() }
        is LoadState.Error -> item {
            PieError(
                mensaje = estado.error.mensajeLegible(),
                onReintentar = { articulos.retry() },
            )
        }
        is LoadState.NotLoading ->
            if (estado.endOfPaginationReached && articulos.itemCount > 0) {
                item { PieFinal() }
            }
    }
}
