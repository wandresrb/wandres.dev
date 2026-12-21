@Database(
    entities = [Nota::class, Etiqueta::class],
    version = 3,
    exportSchema = true,
)
abstract class AppDatabase : RoomDatabase()
