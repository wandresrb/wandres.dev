// El mundo anterior: nada de esto se verifica hasta que se ejecuta.
val cursor = db.rawQuery(
    "SELECT id, titulo FROM notas WHERE titulo LIKE ?",
    arrayOf("%$filtro%")
)
val notas = mutableListOf<Nota>()
cursor.use {
    while (it.moveToNext()) {
        notas += Nota(
            id = it.getLong(it.getColumnIndexOrThrow("id")),
            titulo = it.getString(it.getColumnIndexOrThrow("titulo")),
        )
    }
}
