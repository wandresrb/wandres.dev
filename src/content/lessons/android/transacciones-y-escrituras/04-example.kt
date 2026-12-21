@Dao
interface ArticuloDao {

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertarSiFalta(articulos: List<Articulo>): List<Long>

    @Upsert
    suspend fun guardar(articulos: List<Articulo>)

    @Transaction
    suspend fun sincronizar(remotos: List<Articulo>, vigentes: List<Long>) {
        guardar(remotos)
        borrarFuera(vigentes)
    }

    @Query("DELETE FROM articulos WHERE id NOT IN (:vigentes)")
    suspend fun borrarFuera(vigentes: List<Long>)
}
