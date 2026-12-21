class MensajesPagingSource(
    private val api: MensajesApi,
    private val canalId: String,
) : PagingSource<String, Mensaje>() {

    override suspend fun load(
        params: LoadParams<String>,
    ): LoadResult<String, Mensaje> = try {
        val respuesta = api.mensajes(
            canal = canalId,
            despuesDe = params.key,
            limite = params.loadSize,
        )
        LoadResult.Page(
            data = respuesta.mensajes,
            prevKey = null,                 // solo avanzamos
            nextKey = respuesta.cursorSiguiente,
        )
    } catch (e: IOException) {
        LoadResult.Error(e)
    }
}
