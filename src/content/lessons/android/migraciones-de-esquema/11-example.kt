val MIGRACION_3_4 = object : Migration(3, 4) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("""
            CREATE TABLE notas_nueva (
                id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
                titulo TEXT NOT NULL, contenido TEXT NOT NULL DEFAULT '',
                creada_en INTEGER NOT NULL)
        """)
        db.execSQL("""
            INSERT INTO notas_nueva (id, titulo, contenido, creada_en)
            SELECT id, titulo, COALESCE(contenido, ''), creada_en FROM notas
        """)
        db.execSQL("DROP TABLE notas")
        db.execSQL("ALTER TABLE notas_nueva RENAME TO notas")
        db.execSQL("CREATE INDEX index_notas_titulo ON notas (titulo)")
    }
}
