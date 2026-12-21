@Dao
interface CatalogoDao {

    @Query("SELECT * FROM producto WHERE categoria = :categoria ORDER BY nombre")
    fun observar(categoria: String): Flow<List<ProductoEntity>>

    @Query("SELECT * FROM producto WHERE id = :id")
    fun observarUno(id: String): Flow<ProductoEntity?>
}
