@OptIn(ExperimentalPagingApi::class)
val articulos: Flow<PagingData<ArticuloEntity>> = Pager(
    config = PagingConfig(pageSize = 20),
    remoteMediator = ArticulosRemoteMediator(api, db),
    pagingSourceFactory = { db.articuloDao().paginados() },
).flow.cachedIn(viewModelScope)
