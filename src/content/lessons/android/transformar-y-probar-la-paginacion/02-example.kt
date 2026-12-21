val articulos: Flow<PagingData<ArticuloUi>> = pager.flow
    .map { pagingData ->
        pagingData.map { entidad -> entidad.aModeloUi(formateador) }
    }
    .cachedIn(viewModelScope)
