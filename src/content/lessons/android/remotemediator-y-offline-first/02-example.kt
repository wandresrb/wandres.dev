@Dao
interface ArticuloDao {
    @Query("SELECT * FROM articulos ORDER BY publicado DESC")
    fun paginados(): PagingSource<Int, ArticuloEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertar(articulos: List<ArticuloEntity>)

    @Query("DELETE FROM articulos")
    suspend fun borrarTodo()
}
