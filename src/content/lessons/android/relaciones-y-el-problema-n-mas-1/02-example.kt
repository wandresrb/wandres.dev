@Entity(tableName = "autores")
data class Autor(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    val nombre: String,
)

@Entity(
    tableName = "libros",
    foreignKeys = [
        ForeignKey(
            entity = Autor::class,
            parentColumns = ["id"],
            childColumns = ["autor_id"],
            onDelete = ForeignKey.CASCADE,
        )
    ],
    indices = [Index(value = ["autor_id"])]
)
data class Libro(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    val titulo: String,
    @ColumnInfo(name = "autor_id") val autorId: Long,
)
