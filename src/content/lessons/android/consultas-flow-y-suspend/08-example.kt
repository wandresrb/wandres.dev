@Query("SELECT * FROM notas WHERE archivada = 0 ORDER BY creada_en DESC")
fun observarActivas(): Flow<List<Nota>>
