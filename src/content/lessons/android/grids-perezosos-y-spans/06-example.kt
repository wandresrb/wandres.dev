itemsIndexed(fotos, key = { _, f -> f.id }, span = { indice, _ ->
    if (indice == fotos.lastIndex) GridItemSpan(maxCurrentLineSpan) else GridItemSpan(1)
}) { _, foto -> Miniatura(foto) }
