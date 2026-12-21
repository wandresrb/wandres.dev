interface CatalogoRepository {
    fun observarProductos(categoria: CategoriaId): Flow<List<Producto>>
    suspend fun refrescar(categoria: CategoriaId): Result<Unit>
    suspend fun detalle(id: ProductoId): Result<Producto>
}
