class ArticulosPagingSource(
    private val api: ArticulosApi,
) : PagingSource<Int, Articulo>() {

    override suspend fun load(
        params: LoadParams<Int>,
    ): LoadResult<Int, Articulo> = try {
        val pagina = params.key ?: PRIMERA_PAGINA
        val respuesta = api.articulos(pagina = pagina, tamano = params.loadSize)

        LoadResult.Page(
            data = respuesta.items,
            prevKey = if (pagina == PRIMERA_PAGINA) null else pagina - 1,
            nextKey = if (respuesta.items.isEmpty()) null else pagina + 1,
        )
    } catch (e: IOException) {
        LoadResult.Error(e)
    } catch (e: HttpException) {
        LoadResult.Error(e)
    }
}
