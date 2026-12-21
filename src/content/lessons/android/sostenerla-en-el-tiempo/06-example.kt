val MIGRACION_7_8 = object : Migration(7, 8) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("ALTER TABLE pedido ADD COLUMN cuentaId TEXT NOT NULL DEFAULT ''")
        db.execSQL("UPDATE pedido SET cuentaId = (SELECT id FROM cuenta LIMIT 1)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_pedido_cuenta ON pedido(cuentaId)")
    }
}
