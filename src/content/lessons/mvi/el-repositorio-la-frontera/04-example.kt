// modulo :domain  -- sin dependencias de Android ni de librerias de datos
interface CatalogoRepository { /* ... */ }

// modulo :data  -- depende de :domain, nunca al reves
internal class CatalogoRepositoryImpl(
    private val local: CatalogoDao,
    private val remoto: CatalogoApi,
    private val io: CoroutineDispatcher,
) : CatalogoRepository {
    override fun observarProductos(categoria: CategoriaId): Flow<List<Producto>> =
        local.observar(categoria.valor).map { filas -> filas.map(ProductoEntity::aDominio) }
}
