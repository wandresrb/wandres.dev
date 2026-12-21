@get:Rule
val helper = MigrationTestHelper(getInstrumentation(), AppDatabase::class.java)

@Test
fun migra_3_a_4_conservando_contenido() {
    helper.createDatabase(TEST_DB, 3).apply {
        execSQL("INSERT INTO notas (id, titulo, cuerpo, creada_en) VALUES (1, 'a', 'texto', 0)")
        close()
    }
    val db = helper.runMigrationsAndValidate(TEST_DB, 4, true, MIGRACION_3_4)
    db.query("SELECT contenido FROM notas WHERE id = 1").use {
        it.moveToFirst()
        assertEquals("texto", it.getString(0))
    }
}
