override fun observarProductos(categoria: CategoriaId): Flow<List<Producto>> =
    dao.observar(categoria.valor)
        .map { filas -> filas.map(ProductoEntity::aDominio) }
        .distinctUntilChanged()
        .flowOn(io)
