// Inicialización de SQLite embebido en el Core de Tauri
use rusqlite::{params, Connection, Result};
use std::path::Path;

pub fn inicializar_almacen_local(ruta_db: &Path) -> Result<Connection> {
    let conn = Connection::open(ruta_db)?;

    // Habilita el modo Write-Ahead Logging (WAL) para lecturas concurrentes sin bloqueo
    conn.pragma_update(None, "journal_mode", "WAL")?;
    conn.pragma_update(None, "synchronous", "NORMAL")?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS documentos (
            id TEXT PRIMARY KEY,
            titulo TEXT NOT NULL,
            cuerpo TEXT NOT NULL,
            actualizado_en INTEGER NOT NULL
        )",
        [],
    )?;

    Ok(conn)
}
