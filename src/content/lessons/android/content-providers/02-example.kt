private const val AUTORIDAD = "com.ejemplo.notas.provider"
private const val NOTAS = 1
private const val NOTA_ID = 2

private val rutas = UriMatcher(UriMatcher.NO_MATCH).apply {
    addURI(AUTORIDAD, "notas", NOTAS)
    addURI(AUTORIDAD, "notas/#", NOTA_ID)
}

override fun query(
    uri: Uri, projection: Array<String>?, selection: String?,
    selectionArgs: Array<String>?, sortOrder: String?,
): Cursor = when (rutas.match(uri)) {
    NOTAS -> dao.consultaSegura(projection, selection, selectionArgs, sortOrder)
    NOTA_ID -> dao.porId(ContentUris.parseId(uri))
    else -> throw IllegalArgumentException("Ruta no soportada")
}
