class CatalogoRepositoryImpl(
    private val dao: CatalogoDao,
    private val api: CatalogoApi,
) : CatalogoRepository {

    override fun observarProductos(categoria: CategoriaId): Flow<List<Producto>> =
        dao.observar(categoria.valor).map { it.map(ProductoEntity::aDominio) }

    override suspend fun refrescar(categoria: CategoriaId): Result<Unit> = runCatching {
        val remotos = api.productos(categoria.valor).mapNotNull { it.aEntidadONulo() }
        dao.reemplazarCategoria(categoria.valor, remotos)
    }.mapError()
}
