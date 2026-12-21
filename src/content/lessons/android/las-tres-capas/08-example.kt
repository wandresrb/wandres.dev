// la pantalla observa esto y no puede deducir de donde vino
interface ArticuloRepository {
    fun observar(id: ArticuloId): Flow<Articulo>
    suspend fun refrescar(id: ArticuloId): Result<Unit>
}
