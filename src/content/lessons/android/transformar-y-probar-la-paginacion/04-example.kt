sealed interface FilaArticulos {
    data class Dato(val articulo: ArticuloUi) : FilaArticulos
    data class Separador(val etiqueta: String) : FilaArticulos
}

val filas: Flow<PagingData<FilaArticulos>> = pager.flow
    .map { data -> data.map { FilaArticulos.Dato(it.aModeloUi()) } }
    .map { data ->
        data.insertSeparators { antes: FilaArticulos.Dato?, despues: FilaArticulos.Dato? ->
            when {
                despues == null -> null
                antes == null -> FilaArticulos.Separador(despues.articulo.mes)
                antes.articulo.mes != despues.articulo.mes ->
                    FilaArticulos.Separador(despues.articulo.mes)
                else -> null
            }
        }
    }
    .cachedIn(viewModelScope)
