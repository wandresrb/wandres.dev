class ArticulosViewModel(api: ArticulosApi) : ViewModel() {

    val articulos: Flow<PagingData<Articulo>> = Pager(
        config = PagingConfig(
            pageSize = 20,
            prefetchDistance = 10,
            maxSize = 200,
            enablePlaceholders = false,
        ),
        pagingSourceFactory = { ArticulosPagingSource(api) },
    ).flow.cachedIn(viewModelScope)
}
