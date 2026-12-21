@Entity(tableName = "claves_remotas")
data class ClaveRemota(
    @PrimaryKey val articuloId: String,
    val anterior: Int?,
    val siguiente: Int?,
    val creadoEn: Long = System.currentTimeMillis(),
)
