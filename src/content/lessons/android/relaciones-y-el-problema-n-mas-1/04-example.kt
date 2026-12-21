data class AutorConLibros(
    @Embedded val autor: Autor,
    @Relation(parentColumn = "id", entityColumn = "autor_id")
    val libros: List<Libro>,
)

@Dao
interface BibliotecaDao {
    @Transaction
    @Query("SELECT * FROM autores ORDER BY nombre")
    suspend fun autoresConLibros(): List<AutorConLibros>
}
