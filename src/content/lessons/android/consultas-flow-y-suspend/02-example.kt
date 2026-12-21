@Dao
interface NotaDao {

    @Query("SELECT * FROM notas WHERE id = :id")
    suspend fun porId(id: Long): Nota?

    @Query("SELECT * FROM notas WHERE titulo LIKE '%' || :texto || '%' ORDER BY creada_en DESC")
    suspend fun buscar(texto: String): List<Nota>

    @Query("SELECT * FROM notas WHERE id IN (:ids)")
    suspend fun porIds(ids: List<Long>): List<Nota>

    @Query("SELECT COUNT(*) FROM notas WHERE archivada = 0")
    suspend fun contarActivas(): Int
}
