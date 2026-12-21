@Entity(tableName = "libro_etiqueta", primaryKeys = ["libro_id", "etiqueta_id"],
        indices = [Index(value = ["etiqueta_id"])])
data class LibroEtiqueta(
    @ColumnInfo(name = "libro_id") val libroId: Long,
    @ColumnInfo(name = "etiqueta_id") val etiquetaId: Long,
)

data class LibroConEtiquetas(
    @Embedded val libro: Libro,
    @Relation(
        parentColumn = "id",
        entityColumn = "id",
        associateBy = Junction(
            value = LibroEtiqueta::class,
            parentColumn = "libro_id",
            entityColumn = "etiqueta_id",
        )
    )
    val etiquetas: List<Etiqueta>,
)
