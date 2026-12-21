// una función de desarrollo que llena la base con datos realistas
#[cfg(debug_assertions)]
pub fn generar_datos_de_prueba(conn: &Connection, proyectos: u32, eventos_por: u32) -> Result<()> {
    let tx = conn.unchecked_transaction()?;      // nivel 41.4: sin esto tarda horas
    // … generar …
    tx.commit()
}
