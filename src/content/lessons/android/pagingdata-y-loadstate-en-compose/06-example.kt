val vacio = articulos.loadState.refresh is LoadState.NotLoading &&
    articulos.loadState.append.endOfPaginationReached &&
    articulos.itemCount == 0

when {
    articulos.loadState.refresh is LoadState.Loading -> PantallaCargando()
    articulos.loadState.refresh is LoadState.Error -> PantallaError(
        onReintentar = { articulos.refresh() },
    )
    vacio -> PantallaSinResultados()
    else -> ListaDeArticulos(articulos)
}
