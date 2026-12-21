val MIGRACION_2_3 = object : Migration(2, 3) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("ALTER TABLE notas ADD COLUMN prioridad INTEGER NOT NULL DEFAULT 0")
        db.execSQL("UPDATE notas SET prioridad = 1 WHERE archivada = 0")
    }
}
