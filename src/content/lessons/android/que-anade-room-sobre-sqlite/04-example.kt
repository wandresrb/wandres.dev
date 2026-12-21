@Entity(
    tableName = "notas",
    indices = [Index(value = ["titulo"])]
)
data class Nota(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    @ColumnInfo(name = "titulo") val titulo: String,
    @ColumnInfo(name = "cuerpo", defaultValue = "") val cuerpo: String = "",
    @ColumnInfo(name = "creada_en") val creadaEn: Long,
)

@Dao
interface NotaDao {
    @Insert
    suspend fun insertar(nota: Nota): Long

    @Update
    suspend fun actualizar(nota: Nota)

    @Delete
    suspend fun borrar(nota: Nota)

    @Query("SELECT * FROM notas ORDER BY creada_en DESC")
    fun observarTodas(): Flow<List<Nota>>
}

@Database(entities = [Nota::class], version = 1, exportSchema = true)
abstract class AppDatabase : RoomDatabase() {
    abstract fun notaDao(): NotaDao
}
