let conn = rusqlite::Connection::open(&ruta)?;

// las tres que casi nadie pone y todas hacen falta
conn.pragma_update(None, "journal_mode", "WAL")?;   // nivel 42
conn.pragma_update(None, "foreign_keys", "ON")?;    // no está activo por omisión
conn.pragma_update(None, "busy_timeout", 5000)?;    // esperar en vez de fallar
