private val proyeccionPublica = mapOf(
    "id" to "notas._id",
    "titulo" to "notas.titulo",
    // el campo interno de sincronizacion no figura: no existe para el exterior
)

override fun query(
    uri: Uri, projection: Array<String>?, selection: String?,
    selectionArgs: Array<String>?, sortOrder: String?,
): Cursor {
    require(rutas.match(uri) != UriMatcher.NO_MATCH) { "Ruta no soportada" }

    val columnas = (projection ?: proyeccionPublica.keys.toTypedArray())
        .mapNotNull { proyeccionPublica[it] }        // lo no mapeado se descarta
    require(columnas.isNotEmpty()) { "Proyeccion vacia" }

    // la seleccion del cliente se ignora: se construye desde la ruta
    return db.query(
        SupportSQLiteQueryBuilder.builder("notas")
            .columns(columnas.toTypedArray())
            .selection("visible = ?", arrayOf(1))
            .create()
    )
}
