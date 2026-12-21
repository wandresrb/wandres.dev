interface ArticuloRepo {
    fun observar(id: Id): Flow<Articulo>
    suspend fun refrescar(id: Id): Result<Unit>
}
