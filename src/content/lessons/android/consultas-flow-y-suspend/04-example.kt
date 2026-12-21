data class ResumenNota(
    val id: Long,
    @ColumnInfo(name = "titulo") val titulo: String,
)

@Query("SELECT id, titulo FROM notas ORDER BY titulo")
suspend fun resumenes(): List<ResumenNota>
