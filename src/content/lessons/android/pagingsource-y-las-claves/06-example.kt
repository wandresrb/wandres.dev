override fun getRefreshKey(state: PagingState<Int, Articulo>): Int? {
    val ancla = state.anchorPosition ?: return null
    val pagina = state.closestPageToPosition(ancla) ?: return null
    return pagina.prevKey?.plus(1) ?: pagina.nextKey?.minus(1)
}
