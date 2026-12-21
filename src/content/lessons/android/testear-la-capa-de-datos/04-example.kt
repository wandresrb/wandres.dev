@get:Rule val ayudante = MigrationTestHelper(instrumentacion, AppDatabase::class.java)

@Test fun migracion4a5ConservaLasNotasArchivadas() {
    ayudante.createDatabase(NOMBRE, 4).apply {
        execSQL("INSERT INTO nota VALUES (1, 'Vieja', 1)")
        close()
    }
    val db = ayudante.runMigrationsAndValidate(NOMBRE, 5, true, MIGRACION_4_5)
    db.query("SELECT titulo FROM nota WHERE archivada = 1").use { cursor ->
        assertThat(cursor.moveToFirst()).isTrue()
        assertThat(cursor.getString(0)).isEqualTo("Vieja")
    }
}
