pub fn escribir_atomico(destino: &Path, datos: &[u8]) -> std::io::Result<()> {
    let temporal = destino.with_extension("tmp");

    // 1 · escribir entero en un fichero nuevo, en el mismo directorio
    let mut f = File::create(&temporal)?;
    f.write_all(datos)?;

    // 2 · forzar que llegue al disco de verdad, no solo a la memoria del sistema
    f.sync_all()?;

    // 3 · sustituir: reemplaza sin dejar un estado intermedio visible
    std::fs::rename(&temporal, destino)?;
    Ok(())
}
