pub fn restaurar(conn: &mut Connection, ruta: &Path, copia: &Path) -> Result<(), Error> {
    // 1 · guardar lo actual, por si la restauración era un error
    let seguridad = copia_de_seguridad(conn, ruta)?;
    // 2 · cerrar la conexión antes de sustituir el fichero
    drop(conn);
    // 3 · sustituir con el patrón atómico del nivel 40.2
    std::fs::copy(copia, ruta)?;
    log::info!("restaurado desde {copia:?}; el estado previo quedó en {seguridad:?}");
    Ok(())
}
