@Dao
interface NotaDao {

    // Estado continuo para la pantalla: la UI se redibuja sola.
    @Query("SELECT id, titulo FROM notas WHERE archivada = 0 ORDER BY creada_en DESC")
    fun observarResumenes(): Flow<List<ResumenNota>>

    // Lectura puntual para una acción del usuario o un caso de uso.
    @Query("SELECT * FROM notas WHERE id = :id")
    suspend fun porId(id: Long): Nota?

    // Sin suspend ni Flow: solo dentro de migraciones o de otra transacción.
    @Query("SELECT COUNT(*) FROM notas")
    fun contarBloqueante(): Int
}
