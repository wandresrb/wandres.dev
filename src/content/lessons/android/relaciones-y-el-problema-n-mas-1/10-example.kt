data class AutorConRecuento(
    val id: Long, val nombre: String,
    @ColumnInfo(name = "total_libros") val totalLibros: Int,
)

@Query("""
    SELECT a.id, a.nombre, COUNT(l.id) AS total_libros
    FROM autores a
    LEFT JOIN libros l ON l.autor_id = a.id
    GROUP BY a.id, a.nombre
    ORDER BY total_libros DESC
""")
suspend fun autoresConRecuento(): List<AutorConRecuento>
