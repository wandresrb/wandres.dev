// funciona perfectamente durante dos anos
suspend fun cargarArticulos(): List<Articulo> = api.todosLosArticulos()

@Query("SELECT * FROM articulos ORDER BY publicado DESC")
suspend fun todos(): List<ArticuloEntity>
