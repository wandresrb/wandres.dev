// la lista: ordenada, inmutable, y cada una lleva de la versión N-1 a la N
const MIGRACIONES: &[&str] = &[
    // 1
    "CREATE TABLE proyecto (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL) STRICT;",
    // 2
    "ALTER TABLE proyecto ADD COLUMN creado_en INTEGER NOT NULL DEFAULT 0;",
    // 3
    "CREATE INDEX idx_proyecto_creado ON proyecto(creado_en);",
];

pub fn migrar(conn: &mut Connection, ruta: &Path) -> Result<(), Error> {
    let actual: u32 = conn.query_row("PRAGMA user_version", [], |f| f.get(0))?;
    let objetivo = MIGRACIONES.len() as u32;

    if actual > objetivo {
        return Err(Error::BaseDeVersionPosterior);   // nivel 43.1
    }
    if actual == objetivo {
        return Ok(());
    }

    // 1 · copia antes de tocar nada
    let copia = copia_de_seguridad(conn, ruta)?;

    // 2 · todas las pendientes, en una sola transacción
    let resultado = (|| -> Result<(), Error> {
        let tx = conn.transaction()?;
        for (i, sql) in MIGRACIONES.iter().enumerate().skip(actual as usize) {
            tx.execute_batch(sql)?;
            tx.pragma_update(None, "user_version", (i + 1) as u32)?;
        }
        tx.commit()?;
        Ok(())
    })();

    // 3 · si algo falló, la base quedó como estaba; la copia se conserva
    match resultado {
        Ok(()) => { let _ = std::fs::remove_file(&copia); Ok(()) }
        Err(e) => Err(Error::MigracionFallida { causa: Box::new(e), copia }),
    }
}
